# PRD PusakaFC26

## Tujuan

Mengumpulkan data pemesanan jersey (nama, nomor, ukuran, lengan) dan bukti pembayarannya.

## Peran

- **Publik**: memesan jersey, melihat nomor terpakai, mengunggah bukti transfer.
- **Admin**: melihat pesanan dan statistik, membuat struk manual.
- **Super admin**: ubah/hapus pesanan, impor/ekspor, review bukti transfer.

## Fitur yang ada di kode

1. Form pendaftaran dan daftar nomor terpakai.
2. Unggah bukti transfer dan review manual.
3. Panel admin: pencarian, filter, pagination (20), ekspor XLSX/JSON, impor JSON (maksimal 2 MB).
4. Struk generator untuk pembayaran manual.

## Definisi "rilis publik"

Orang lain dapat clone, mengisi env sendiri, menjalankan, dan memakai aplikasi dengan aman: setup bersih berhasil; lint, test, dan build lulus; tidak ada celah keamanan/privasi yang diketahui; ada CI; dokumen sesuai kode. Sisa pekerjaan dilacak di GitHub Issues berjudul `[Langkah NN]`.
