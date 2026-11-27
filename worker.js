export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/check") {
      const headers = {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json"
      };
      const key = (url.searchParams.get("key") || "").trim();
      const validKeys = (env.LICENTE_PRO || "").split(",").map(k => k.trim());
      const isValid = key !== "" && validKeys.includes(key);

      return new Response(JSON.stringify({ valid: isValid }), { headers });
    }

    return env.ASSETS.fetch(request);
  }
};
