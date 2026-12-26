# Spesifikasi PusakaFC26

## Validasi pesanan

| Field | Aturan |
| --- | --- |
| Gender | PRIA / WANITA |
| Nama punggung | 2-20 huruf/angka/spasi, huruf besar, unik |
| Nomor punggung | 1-999 (01-09 boleh); unik kecuali mode super admin publik |
| Ukuran | S, M, L, XL, XXL, XXXL |
| Lengan | PANJANG / PENDEK |

## Halaman

`/` dan `/admin`.

## API

| Route | Fungsi |
| --- | --- |
| `orders` | daftar nomor terpakai, buat pesanan |
| `receipts/submit` | unggah bukti |
| `receipts/pending`, `[id]/approve`, `[id]/reject`, `[id]/replace` | review |
| `admin/login`, `logout`, `session`, `orders`, `stats`, `export`, `import`, `treasurer-receipts`, `super-admin/verify` | panel admin |
| `super-admin/verify`, `status`, `logout` | super admin publik |

## Bukti transfer

JPG/PNG/WebP maksimal 10 MB, disimpan sebagai WebP. Kirim ulang menimpa baris pendaftar yang sama.
