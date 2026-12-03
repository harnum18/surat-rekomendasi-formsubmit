/**
 * Proxy AI (Gemini) untuk form Surat Rekomendasi Satu Persen — Cloudflare Worker.
 *
 * Menyimpan GEMINI_API_KEY di sisi server, meneruskan permintaan "rapikan bahasa"
 * dari halaman web, dan mengembalikan hasilnya. Key TIDAK pernah dikirim ke browser.
 *
 * Variabel yang perlu diisi di Worker (Settings → Variables and Secrets):
 *   GEMINI_API_KEY  (Secret)  - API key Gemini kamu
 *   ALLOWED_ORIGIN  (Text)    - mis. https://harnum18.github.io
 *   CLIENT_TOKEN    (Secret)  - kata sandi bebas (opsional, disarankan)
 *   MODEL           (Text)    - opsional, default "gemini-3.5-flash-lite"
 */

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export default {
  async fetch(request, env) {
    const origin = env.ALLOWED_ORIGIN || "*";
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Client-Token",
      "Vary": "Origin",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return reply({ error: "method not allowed" }, 405, cors);

    if (env.CLIENT_TOKEN && request.headers.get("X-Client-Token") !== env.CLIENT_TOKEN) {
      return reply({ error: "unauthorized" }, 401, cors);
    }

    let body;
    try { body = await request.json(); }
    catch { return reply({ error: "bad json" }, 400, cors); }

    const content = String(body.content || "").slice(0, 4000);
    const instruction = String(body.instruction || "Rapikan bahasa berikut menjadi bahasa Indonesia baku.");
    const model = env.MODEL || DEFAULT_MODEL;

    if (!env.GEMINI_API_KEY) return reply({ error: "server key not configured" }, 500, cors);
    if (!content.trim()) return reply({ result: "" }, 200, cors);

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`;
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: instruction + "\n\n---\n" + content }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
        }),
      });
      if (!r.ok) return reply({ error: "upstream", status: r.status }, 502, cors);
      const j = await r.json();
      const text = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      return reply({ result: text }, 200, cors);
    } catch (e) {
      return reply({ error: "fetch failed" }, 502, cors);
    }
  },
};

function reply(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
}
