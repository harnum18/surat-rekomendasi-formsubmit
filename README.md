# Surat Rekomendasi Satu Persen — Web Form

Form mobile-friendly untuk klien pemerintahan: mereka isi **2 bagian (Q1 data + Q2 testimoni
dengan 3 pertanyaan pemandu)** dari HP → surat otomatis jadi → bisa **diedit** →
**Download .doc / PDF** → klik **Kirim** → masuk ke `partnership@satupersen.net`.

Semuanya ada di **satu file**: `index.html` (tanpa install, tanpa server, tanpa database).

---

## 1. Alur & pertanyaan

**Q1 — Data instansi & program**
- Nama instansi/unit
- Nama lengkap penanda tangan
- Jabatan (+ NIP opsional)
- Produk Satu Persen yang dipakai
- Tahun pelaksanaan program
- Email instansi (opsional)

**Q2 — Testimoni** (dipecah 3 pertanyaan supaya mudah dijawab, jawabannya otomatis dirangkai):
- **2a.** Manfaat terbesar yang dirasakan? *(wajib)*
- **2b.** Bagaimana pengalaman bekerja sama dengan tim Satu Persen? *(opsional)*
- **2c.** Rekomendasi dalam satu kalimat → jadi **kutipan landing page**

Alur klien: **Isi → Generate Surat → edit di layar → Download .doc/.PDF → Kirim**.
Hasil kiriman berisi **surat final hasil editan + data + kutipan landing page**.

---

## 2. Mengirim email — Web3Forms, atau Tally?

Klien menekan tombol Kirim, dan isi form harus sampai ke `partnership@satupersen.net`.
Ada beberapa cara; pilih salah satu.

### Opsi A — Web3Forms (paling sederhana, rekomendasi)
Web3Forms itu **bukan form builder**, hanya "kurir email" gratis tanpa server.
1. Buka <https://web3forms.com>, masukkan `partnership@satupersen.net` → dapat **Access Key** via email.
2. Tempel di `index.html`:
   ```js
   const CONFIG = {
     targetEmail: "partnership@satupersen.net",
     web3formsKey: "",   // <-- tempel access key di sini
     brandName: "Satu Persen",
   };
   ```

### Opsi B — Tally saja (tanpa generate surat)
Kamu sudah punya Tally. **Tally = form builder** (mirip Google Form). Dia bisa mengumpulkan
jawaban & mengirim notifikasi email ke `partnership@satupersen.net` (atur di bagian
*Notifications / Emails* pada form Tally).

> **Yang tidak bisa dilakukan Tally:** men-generate surat, membiarkan klien mengedit surat,
> lalu mengirim surat hasil editan. Itu butuh aplikasi ini. Tally hanya mengumpulkan jawaban.
> Jadi kalau kamu pakai Tally saja, klien mengisi seperti form biasa — tetap jalan, tapi tanpa
> fitur "surat jadi + bisa direvisi + download .doc/PDF".

### Opsi C — Webhook Make/Zapier (kalau kamu sudah pakai bareng Tally)
Kalau kamu punya otomasi Make/Zapier, ganti `web3formsKey` dengan webhook:
```js
// di fungsi send(), ganti fetch ke web3forms menjadi:
await fetch("https://hook.eu2.make.com/XXXXXXXX", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload())
});
```
Lalu di Make/Zapier: terima data → kirim email ke `partnership@satupersen.net`.
Bisa juga sekalian dicatat ke Tally/Google Sheet.

> Selama `web3formsKey` masih kosong, tombol **Kirim** tetap berfungsi dengan membuka aplikasi
> email klien (isi surat sudah otomatis tertulis) — aman untuk uji coba awal.

---

## 3. Jadikan link untuk dibagikan

- **Netlify Drop** (tercepat): <https://app.netlify.com/drop> → tarik `index.html` ke situ → dapat link.
- **GitHub Pages**: upload `index.html` ke repo, aktifkan Pages.
- **ZCode Sites**: bisa dideploy langsung dari ZCode (minta saja).

---

## 4. Kustomisasi cepat (semua di `index.html`)

| Ingin ubah | Cari di file |
|---|---|
| Email tujuan | `targetEmail` di blok `CONFIG` |
| **Daftar produk Satu Persen** | `<datalist id="produkList">` — ganti dengan produk asli |
| Kata/isi surat | fungsi `buildLetter()` |
| Teks & judul halaman | `<header class="top">` |
| Warna brand | variabel `--navy`, `--accent` di `:root` |

---

## 5. Privasi & keamanan

- **Tidak ada data** yang dikirim/disimpan sampai klien menekan **Kirim**.
- Tidak ada server milik kita; tidak ada database.
- Untuk pemakaian publik, tambahkan verifikasi domain di penyedia kirim email pilihanmu.

## 6. Cek sebelum dipakai
- [ ] Sudah pilih cara kirim (Web3Forms / webhook) dan tes ke email tujuan.
- [ ] Ganti daftar produk di `datalist`.
- [ ] Buka link di HP dan coba isi sampai Kirim; pastikan `.doc` rapi di Word/Google Docs.
