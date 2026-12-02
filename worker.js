export default {
  async fetch(request, env) {
    const url = new URL(request.url);
   const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
  "Content-Type": "application/json"
};
    // Permitem verificarea CORS pentru browser și Android APK
if (request.method === "OPTIONS") {
  return new Response(null, {
    status: 204,
    headers: cors
  });
}

    // === 1. ACTIVARE (prima dată - trimite Nume + Cheie + Device ID) ===
    if (url.pathname === "/api/activate" && request.method === "POST") {
      try {
        const body = await request.json();
        const { name, key, deviceId } = body;

        if (!name || !key || !deviceId) {
          return new Response(JSON.stringify({ valid: false, error: "Date incomplete." }), { headers: cors });
        }

        const licenseData = await env.LICENSES_KV.get(key);
        if (!licenseData) {
          return new Response(JSON.stringify({ valid: false, error: "Cheia de licență nu există." }), { headers: cors });
        }

        let license = JSON.parse(licenseData);

        if (license.active === false) {
          return new Response(JSON.stringify({ valid: false, error: "Această licență a fost dezactivată." }), { headers: cors });
        }

        if (!license.devices) license.devices = [];
        const maxDevices = license.maxDevices || 2;

        if (!license.devices.includes(deviceId)) {
          if (license.devices.length >= maxDevices) {
            return new Response(JSON.stringify({
              valid: false,
              error: `Limita de ${maxDevices} dispozitive a fost atinsă pentru această licență. Contactează-ne pentru resetare.`
            }), { headers: cors });
          }
          license.devices.push(deviceId);
          license.name = name; // actualizăm numele la activare
          await env.LICENSES_KV.put(key, JSON.stringify(license));
        }

        return new Response(JSON.stringify({
          valid: true,
          name: license.name,
          deviceCount: license.devices.length,
          maxDevices: maxDevices
        }), { headers: cors });

      } catch (err) {
        return new Response(JSON.stringify({ valid: false, error: "Eroare server: " + err.message }), { headers: cors });
      }
    }

    // === 2. VERIFICARE (la fiecare pornire a aplicației) ===
    if (url.pathname === "/api/check" && request.method === "GET") {
      const key = url.searchParams.get("key");
      const deviceId = url.searchParams.get("deviceId");

      if (!key || !deviceId) {
        return new Response(JSON.stringify({ valid: false }), { headers: cors });
      }

      try {
        const licenseData = await env.LICENSES_KV.get(key);
        if (!licenseData) {
          return new Response(JSON.stringify({ valid: false }), { headers: cors });
        }
        const license = JSON.parse(licenseData);
        if (license.active === false) {
          return new Response(JSON.stringify({ valid: false }), { headers: cors });
        }
        const isValid = license.devices && license.devices.includes(deviceId);
        return new Response(JSON.stringify({ valid: isValid, name: license.name }), { headers: cors });
      } catch (err) {
        return new Response(JSON.stringify({ valid: false }), { headers: cors });
      }
    }


    // === ADMIN - ELIMINARE UN SINGUR DISPOZITIV ===
if (url.pathname === "/api/admin/remove-device") {
  const secret = url.searchParams.get("secret");
  const key = url.searchParams.get("key");
  const deviceId = url.searchParams.get("deviceId");

  if (secret !== env.ADMIN_SECRET) {
    return new Response(JSON.stringify({
      valid: false,
      error: "Acces interzis."
    }), { headers: cors });
  }

  if (!key || !deviceId) {
    return new Response(JSON.stringify({
      valid: false,
      error: "Lipsește cheia sau ID-ul dispozitivului."
    }), { headers: cors });
  }

  const licenseData = await env.LICENSES_KV.get(key);

  if (!licenseData) {
    return new Response(JSON.stringify({
      valid: false,
      error: "Licența nu există."
    }), { headers: cors });
  }

  const license = JSON.parse(licenseData);

  license.devices = (license.devices || []).filter(
    id => id !== deviceId
  );

  await env.LICENSES_KV.put(key, JSON.stringify(license));

  return new Response(JSON.stringify({
    valid: true,
    message: "Dispozitiv eliminat.",
    remainingDevices: license.devices.length
  }), { headers: cors });
}
    
    // === 3. ADMIN - RESET DEVICES (protejat cu secret) ===
    // Exemplu: https://3d-print-quote.3dquote.workers.dev/api/admin/reset?secret=PAROLA_TA&key=FAV-PRO-160J-267G
    if (url.pathname === "/api/admin/reset") {
      const secret = url.searchParams.get("secret");
      const key = url.searchParams.get("key");

      if (secret !== env.ADMIN_SECRET) {
        return new Response(JSON.stringify({ valid: false, error: "Acces interzis." }), { headers: cors });
      }
      if (!key) {
        return new Response(JSON.stringify({ valid: false, error: "Lipsește cheia." }), { headers: cors });
      }

      const licenseData = await env.LICENSES_KV.get(key);
      if (!licenseData) {
        return new Response(JSON.stringify({ valid: false, error: "Licența nu există." }), { headers: cors });
      }
      const license = JSON.parse(licenseData);
      license.devices = [];
      await env.LICENSES_KV.put(key, JSON.stringify(license));

      return new Response(JSON.stringify({ valid: true, message: "Dispozitive resetate cu succes." }), { headers: cors });
    }

    // === 4. ADMIN - LISTARE TOATE LICENȚELE ===
    // Exemplu: https://3d-print-quote.3dquote.workers.dev/api/admin/list?secret=PAROLA_TA
    if (url.pathname === "/api/admin/list") {
      const secret = url.searchParams.get("secret");
      if (secret !== env.ADMIN_SECRET) {
        return new Response(JSON.stringify({ valid: false, error: "Acces interzis." }), { headers: cors });
      }

      const list = await env.LICENSES_KV.list();
      const result = [];
      for (const k of list.keys) {
        const val = await env.LICENSES_KV.get(k.name);
        result.push({ key: k.name, data: JSON.parse(val) });
      }
      return new Response(JSON.stringify(result), { headers: cors });
    }

    return env.ASSETS.fetch(request);
  }
};
