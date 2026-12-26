# Checkpoint - PusakaFC26

Tanggal: 2026-12-26. Status: **ditangguhkan**. Commit acuan `main`: 372c2ef.

## Cara melanjutkan

1. `git clone https://github.com/pusakajeumala26/PusakaFC26.git`
2. Salin berkas dari backup lokal (folder `_Archive/PusakaApps/PusakaFC/`) ke hasil clone dengan path relatif yang sama.
3. Ikuti [WORKFLOW.md](WORKFLOW.md).
4. Kerjakan GitHub Issues `[Langkah NN]` sesuai urutan.

## Berkas di backup lokal (hanya nama)

- `.env`, `desktop.ini`
- `docs/notes/`, `docs/export/` (data pribadi), berkas catatan fitur di `docs/features/` yang tidak dilacak git
- `logs/`, `graphify-out/` (tanpa cache)

Backup bersama: data peserta di `.Data/` (spreadsheet, foto, dua script PowerShell) dan git bundle semua repo di `_bundles/`. Integritas: `MANIFEST.sha256.txt` (SHA-256).

Tidak di-backup, bisa dibuat ulang: `node_modules`, `.next` (`bun install`).

## Sudah selesai

- Fitur di [PRD.md](PRD.md).
- `eslint .` lulus.
- Stash dan commit lokal disimpan di branch `archive/*` dan branch fitur yang sudah di-push.

## Belum selesai / belum diverifikasi

- `typecheck` dan `build` belum diverifikasi; build mengabaikan error TypeScript.
- Tidak ada test otomatis dan CI.
- Env dan perilaku produksi belum diverifikasi.
