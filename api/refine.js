/**
 * Proxy AI (Gemini) sebagai Vercel Serverless Function.
 *
 * Key disimpan di Environment Variable Vercel (GEMINI_API_KEY), jadi tidak
 * pernah tampil di halaman publik. Halaman web memanggil:
 *   POST https://<project>.vercel.app/api/refine
 *
 * Env vars yang perlu diisi di Vercel (Project → Settings → Environment Variables):
 *   GEMINI_API_KEY  - API key Gemini kamu              (wajib)
 *   ALLOWED_ORIGIN  - mis. https://harnum18.github.io  (disarankan)
 *   CLIENT_TOKEN    - kata sandi bebas                 (opsional, disarankan)
 *   MODEL           - default "gemini-3.5-flash-lite"  (opsional)
 */

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

export default async function handler(req, res) {
  const origin = process.env.ALLOWED_ORIGIN || "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Client-Token");
  res.setHeader("Vary", "Origin");

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });

  if (process.env.CLIENT_TOKEN && req.headers["x-client-token"] !== process.env.CLIENT_TOKEN) {
    return res.status(401).json({ error: "unauthorized" });
  }

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  const content = String(body.content || "").slice(0, 4000);
  const instruction = String(body.instruction || "Rapikan bahasa berikut menjadi bahasa Indonesia baku.");
  const model = process.env.MODEL || DEFAULT_MODEL;

  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: "server key not configured" });
  if (!content.trim()) return res.status(200).json({ result: "" });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: instruction + "\n\n---\n" + content }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
      }),
    });
    if (!r.ok) return res.status(502).json({ error: "upstream", status: r.status });
    const j = await r.json();
    const text = j?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return res.status(200).json({ result: text });
  } catch (e) {
    return res.status(502).json({ error: "fetch failed" });
  }
}
