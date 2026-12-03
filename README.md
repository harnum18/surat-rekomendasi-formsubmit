# Surat Rekomendasi Satu Persen — Web Form

Form mobile-friendly untuk klien pemerintahan: isi **2 bagian** dari HP → surat otomatis jadi
(beserta **kop resmi Satu Persen**) → bisa **diedit & ditandatangani** → **Download .doc / PDF**
→ **Kirim** ke `partnership@satupersen.net`.

Satu file saja: `index.html` (tanpa install/server/database).

---

## 1. Pertanyaan & alur

**Q1 — Data instansi & program**
- Nama instansi/unit
- Nama lengkap penanda tangan
- Jabatan
- **Produk Satu Persen yang dipakai** (bisa pilih lebih dari satu):
  In House Training · Psikotes · Konsultasi Pegawai · Mengundang Pembicara · **Lainnya** (isi sendiri)
- Tahun pelaksanaan program

**Q2 — Testimoni** (dipecah 3 pertanyaan supaya mudah dijawab):
- **2a.** Manfaat terbesar yang dirasakan *(wajib)*
- **2b.** Pengalaman bekerja sama dengan tim Satu Persen *(opsional)*
- **2c.** Rekomendasi dalam satu kalimat → jadi **kutipan landing page**

**Alur:** Isi → **Generate Surat** → ketuk untuk edit → **✍️ Tambah tanda tangan** →
Download .doc/.PDF → **Kirim**.

Surat otomatis memakai **kop Satu Persen** (logo + `PT. Satu Persen Edukasi` + alamat).

---

## 2. Kalimat dirapikan oleh AI (opsional tapi disarankan)

Jawaban klien **ditulis ulang** jadi bahasa Indonesia baku oleh AI sebelum masuk surat.
Contoh: `"pelatihan yang diberikan oke sih"` → `"Pelatihan yang diberikan sangat relevan dan
sesuai kebutuhan instansi kami."`

Aktifkan dengan mengisi `CONFIG.ai` di `index.html`:

```js
ai: {
  provider: "openrouter",              // "openrouter" | "gemini" | "openai" | "custom"
  apiKey: "ISI_API_KEY_DI_SINI",
  model: "meta-llama/llama-3.3-70b-instruct:free",
  endpoint: "",
}
```

Cara dapat key:
- **OpenRouter** (paling mudah, ada model gratis): daftar di <https://openrouter.ai/keys>
- **Gemini** (gratis, bisa dibatasi ke situs): <https://aistudio.google.com/apikey>
  — di Google Cloud bisa dibatasi *HTTP referrer* ke `https://harnum18.github.io/*` supaya
  key tidak bisa dipakai sembarangan.

Kalau `apiKey` dibiarkan `""`, surat otomatis memakai **perapian lokal** saja (kapitalisasi,
spasi, tanda baca) — tanpa tulis ulang bahasa.

> ⚠️ **Keamanan:** key tertanam di halaman publik, jadi bisa dilihat orang. Sebaiknya pakai key
> dengan **batas pemakaian**, atau lewat **proxy** (set `provider: "custom"` + `endpoint` ke
> URL proxy, mis. Cloudflare Worker yang menyimpan key di sisi server).


---

## 2b. Proxy AI (aman — key tidak tampil di halaman)

Kalau kamu ingin pakai **API key yang sama** dengan aplikasi lain dan tetap aman, jangan tempel
key di `index.html`. Pakai proxy: halaman memanggil **Cloudflare Worker**, Worker yang menyimpan key.

**Setup (sekali, ~5 menit, gratis):**

1. Daftar/masuk <https://dash.cloudflare.com> → menu **Workers & Pages** → **Create** →
   **Create Worker** → beri nama, mis. `satupersen-ai` → **Deploy**.
2. Klik **Edit code** → hapus isinya → tempel seluruh isi `proxy/worker.js` → **Deploy**.
3. Masuk **Settings → Variables and Secrets**, tambahkan:
   | Nama | Tipe | Nilai |
   |---|---|---|
   | `OPENROUTER_API_KEY` | **Secret** | key OpenRouter kamu (`sk-or-...`) |
   | `ALLOWED_ORIGIN` | Text | `https://harnum18.github.io` |
   | `CLIENT_TOKEN` | Secret | kata sandi bebas, mis. `sp-2024-xyz` *(opsional, disarankan)* |
   | `MODEL` | Text | *(opsional)* model OpenRouter pilihanmu |
4. Catat URL Worker-nya, mis. `https://satupersen-ai.<namamu>.workers.dev`.
5. Isi `CONFIG.ai` di `index.html`:
   ```js
   ai: {
     provider: "custom",
     apiKey: "",
     endpoint: "https://satupersen-ai.<namamu>.workers.dev",
     clientToken: "sp-2024-xyz",   // sama dengan CLIENT_TOKEN di Worker
     model: "",
   }
   ```

Dengan ini, key hanya ada di sisi Cloudflare dan tidak pernah muncul di halaman maupun di
repo GitHub.

**Untuk Gemini** (bukan OpenRouter): pakai file **`proxy/worker-gemini.js`** (bukan
`worker.js`), dan ganti nama variabel secret-nya:
`GEMINI_API_KEY` (isi = key Gemini kamu) + `ALLOWED_ORIGIN` + `CLIENT_TOKEN` + `MODEL`
(default `gemini-3.5-flash-lite`).

> ⚠️ **Kenapa tidak boleh ditanam langsung?** Saat dicoba, GitHub memblokir push-nya dengan
> peringatan *"GCP API Key Bound to a Service Account"*. Key tipe ini bersifat sensitif, jadi
> wajib lewat proxy dan tidak boleh ada di file publik.

---

## 3. Mengirim email

Sudah memakai **Web3Forms** (access key sudah tertanam). Tombol **Kirim** mengirim email berisi
surat final + data + kutipan ke `partnership@satupersen.net`.

- Kalau `web3formsKey` dikosongkan, tombol Kirim otomatis membuka aplikasi email klien.
- Pastikan email verifikasi Web3Forms (kalau ada) sudah diklik pada `partnership@satupersen.net`.

---

## 4. Kustomisasi cepat (semua di `index.html`)

| Ingin ubah | Cari di file |
|---|---|
| Email tujuan | `targetEmail` di blok `CONFIG` |
| Kop (nama & alamat PT) | `CONFIG.kop.company` / `CONFIG.kop.address` |
| Logo kop | konstanta `LOGO` (PNG base64) |
| Daftar produk | blok `<label class="chk">` di Q1 |
| Kata/isi surat | fungsi `buildLetterHTML()` |
| Warna brand | variabel `--navy`, `--accent` di `:root` |

---

## 5. Hosting & update

Sudah live di GitHub Pages:
**https://harnum18.github.io/surat-rekomendasi-satu-persen/**

Setiap `git push` ke branch `main` → Pages otomatis memperbarui (link tetap sama).

---

## 6. Setup yang SUDAH aktif (per catatan ini)

| Bagian | Detail |
|---|---|
| Halaman | `https://harnum18.github.io/surat-rekomendasi-satu-persen/` (GitHub Pages, branch `main`) |
| Repo | `https://github.com/harnum18/surat-rekomendasi-satu-persen` |
| Proxy AI | `https://satupersen-ai.vercel.app/api/refine` (Vercel project `satupersen-ai`) |
| Key Gemini | disimpan sebagai **Environment Variable** di Vercel (`GEMINI_API_KEY`) — tidak ada di halaman/repo |
| `CONFIG.ai` di `index.html` | `provider: "custom"`, `endpoint: "https://satupersen-ai.vercel.app/api/refine"`, `clientToken: "sp-1a1edd26b0c1"` |

Catatan perawatan:
- Ganti/pindah key Gemini → ubah Environment Variable `GEMINI_API_KEY` di Vercel, lalu **Redeploy**.
- `clientToken` ikut terlihat di halaman (bukan rahasia kuat) — fungsinya menahan pemakaian asal-asalan.
- Proxy ini di-deploy lewat API (bukan lewat integrasi Git), jadi kalau `api/refine.js` diubah,
  perlu deploy ulang (kirim perintahnya saja).

---

## 7. Hemat kuota AI

- **Sudah rapi → tidak dikirim ke AI.** Jawaban yang sudah formal (tidak ada kata informal,
  ≥ 4 kata, diakhiri tanda baca) dilewati; surat cukup pakai perapian lokal.
- **Cache.** Teks yang sama tidak dihubungi AI dua kali (hasil disimpan di `localStorage`).
- **Hanya field yang perlu** yang dikirim (manfaat / pengalaman) bila salah satunya sudah rapi.
- **Kuota habis / AI error → tetap jalan.** Generate tidak pernah gagal: otomatis lanjut dengan
  perapian lokal, dan di sesi itu AI tidak dipanggil lagi (`AI_DOWN`).

---
## Varian FormSubmit (untuk perbandingan)

Cabang `formsubmit`: pengiriman email memakai **FormSubmit.co** (gratis, **mendukung lampiran
file**), menggantikan Web3Forms. Aktifkan dengan sekali klik tautan konfirmasi yang dikirim ke
`partnership@satupersen.net` saat submit pertama.
