# Arsitektur PusakaFC26

Diturunkan dari kode pada `main` (commit 372c2ef). Konfigurasi produksi **belum diverifikasi**.

```text
Browser -> Next.js 16 (App Router, React 19) di Vercel
             -> PostgreSQL (Supabase) lewat Prisma 6
             -> Supabase Storage (bukti transfer, WebP)
```

## Data

| Model | Isi |
| --- | --- |
| JerseyOrder | pesanan; nama punggung unik, nomor punggung berupa string |
| PaymentReceipt | satu bukti transfer per pendaftar, dengan status |
| TreasurerReceipt | struk manual yang dibuat bendahara/admin |
| AdminLoginAttempt | pembatas percobaan login admin |

Migrasi ada di `prisma/migrations/`.

## Alur bukti transfer

Pendaftar dipilih, nomor WhatsApp dan gambar dikirim; server memvalidasi, mengubah ke WebP, mengunggah, lalu menyimpan status menunggu review. Disetujui atau ditolak secara manual; penolakan menghapus baris dan berkas. Tidak ada OCR, Gemini, atau WAHA.

## Autentikasi

Cookie terpisah untuk admin (8 jam) dan super admin (1 jam). Logikanya di `src/lib/auth.ts`.

## Catatan build

`next.config.ts` memakai output standalone dan memasang header keamanan. Error TypeScript menggagalkan build.

## Keamanan

- Secret sesi dan password admin wajib dari env; tidak ada nilai bawaan.
- Batas percobaan login, super admin, pendaftaran, dan unggah struk disimpan di database (`src/lib/rate-limit.ts`, tabel `AdminLoginAttempt`).
- `src/proxy.ts` menolak request API pengubah data dari origin lain.
- Bucket struk bersifat privat; reviewer mendapat signed URL berumur 1 jam.
