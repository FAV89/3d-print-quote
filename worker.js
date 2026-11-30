export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/check") {
      const corsHeaders = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8"
      };

      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      if (request.method !== "POST") {
        return new Response(JSON.stringify({ valid: false, error: "Method not allowed" }), {
          status: 405,
          headers: { ...corsHeaders, "Allow": "POST, OPTIONS" }
        });
      }

      let key = "";
      try {
        const body = await request.json();
        key = typeof body.key === "string" ? body.key.trim() : "";
      } catch {
        return new Response(JSON.stringify({ valid: false, error: "Invalid JSON" }), {
          status: 400,
          headers: corsHeaders
        });
      }

      const validKeys = (env.LICENTE_PRO || "")
        .split(",")
        .map(value => value.trim())
        .filter(Boolean);

      const valid = key.length > 0 && validKeys.includes(key);

      return new Response(JSON.stringify({ valid }), {
        status: 200,
        headers: corsHeaders
      });
    }

    return env.ASSETS.fetch(request);
  }
};
