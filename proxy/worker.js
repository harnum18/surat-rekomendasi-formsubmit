/**
 * Proxy AI untuk form Surat Rekomendasi Satu Persen (Cloudflare Worker).
 *
 * Tugasnya: menyimpan API key OpenRouter di sisi server, meneruskan permintaan
 * "rapikan bahasa" dari halaman web, dan mengembalikan hasilnya. Key TIDAK
 * pernah terkirim ke browser, jadi aman walau halamannya publik.
 *
 * Cara pakai: lihat README.md bagian "Proxy AI (aman)".
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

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

    // Token opsional: kalau env CLIENT_TOKEN diisi, pemanggil harus mengirim
    // header yang sama (mengurangi penyalahgunaan walau URL proxy diketahui).
    if (env.CLIENT_TOKEN && request.headers.get("X-Client-Token") !== env.CLIENT_TOKEN) {
      return reply({ error: "unauthorized" }, 401, cors);
    }

    let body;
    try { body = await request.json(); }
    catch { return reply({ error: "bad json" }, 400, cors); }

    const content = String(body.content || "").slice(0, 4000);
    const instruction = String(body.instruction || "Rapikan bahasa berikut menjadi bahasa Indonesia baku.");
    const model = env.MODEL || "meta-llama/llama-3.3-70b-instruct:free";

    if (!env.OPENROUTER_API_KEY) return reply({ error: "server key not configured" }, 500, cors);
    if (!content.trim()) return reply({ result: "" }, 200, cors);

    try {
      const r = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + env.OPENROUTER_API_KEY,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          response_format: { type: "json_object" },
          messages: [{ role: "user", content: instruction + "\n\n---\n" + content }],
        }),
      });

      if (!r.ok) return reply({ error: "upstream", status: r.status }, 502, cors);
      const j = await r.json();
      const text = j?.choices?.[0]?.message?.content || "";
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
