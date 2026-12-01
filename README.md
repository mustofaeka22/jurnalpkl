# Jurnal Harian PKL

## 1. Nama Aplikasi dan Alamat Vercel
- **Nama Aplikasi:** Jurnal PKL
- **Alamat Vercel:** `https://vercel.app`
- **Alamat Repository:** 'https://github.com/mustofaeka22/jurnalpkl'

## 2. Cara Menjalankan di Laptop dan Variabel Lingkungan
1. Clone repositori dan masuk ke folder proyek:
   ```bash
   git clone <url-repositori-kamu>
   cd <nama-folder-proyek>
2. Menjalankan dependensi:
    npm install
3. Menyiapkan variabel lingkungan 
    -SUPABASE_URL
    -SUPABASE_SECRET_KEY
    -ADMIN_PASSWORD=JurnalPKLadmin
    -SESSION_SECRET
3. Jalankan skrip database.sql di SQL EDITOR SUPABASE untuk membuat tabel dan data contoh
4. Jalankan server pengembangan:
    npm run dev

## 3. Daftar Halaman dan Fungsinya
/ (Beranda): Halaman pembuka aplikasi yang dapat diakses tanpa login untuk informasi ringkas alur jurnal PKL dan navigasi masuk.

/masuk: Halaman masuk peserta PKL (dan/atau pengguna) untuk memulai sesi kerja.

/jurnal: Workspace peserta PKL yang menampilkan profil singkat, ringkasan jam/status jurnal, serta daftar riwayat jurnal harian.

/jurnal/baru: Halaman form untuk membuat catatan jurnal harian PKL baru.

/jurnal/[id]/ubah: Halaman form untuk mengubah jurnal harian yang masih berstatus dapat diubah (bukan disetujui).

Halaman/fitur admin (jika tersedia): Pengelolaan data/verifikasi/status jurnal sesuai hak akses yang berlaku.

## 4. Aturan Bisnis dan Lapisan Penerapannya
Batas tanggal & durasi jam: Tanggal jurnal divalidasi agar berada dalam rentang tanggal yang diizinkan (tidak melebihi hari ini dan sesuai batas hari ke belakang) serta durasi jam berupa angka bulat dalam rentang wajar — diterapkan di server / Server Action (app/actions/murid.ts) dan dilengkapi batas input di form.

Maksimal 1 jurnal per hari: Mencegah pencatatan lebih dari satu jurnal untuk siswa/murid pada tanggal yang sama — diterapkan di server / Server Action (cek data sebelum insert/update) dan dapat diperkuat dengan constraint/indeks unik di basis data (database.sql).

Penguncian jurnal berstatus disetujui: Jurnal yang sudah disetujui tidak dapat diubah oleh peserta — diterapkan di server / Server Action (ubahJurnalAction) dan tercermin pada tampilan tombol/status di UI (/jurnal).

Kepemilikan data & validasi input: Memastikan perubahan jurnal hanya dilakukan oleh pemilik sesi yang valid dan mengembalikan pesan umpan balik yang ramah — diterapkan di server / Server Action.

## 5. Keamanan
Kunci yang dipakai:

NEXT_PUBLIC_SUPABASE_ANON_KEY untuk akses publik/klien sesuai kebijakan yang diizinkan.

SUPABASE_SERVICE_ROLE_KEY dipakai di sisi server (lib/supabase-admin.ts / Server Action) untuk operasi terkelola setelah pengecekan sesi dan aturan bisnis di server.

Rahasia sesi/cookie (lib/session.ts) untuk menjaga autentikasi sesi pengguna.

Apa yang ditutup RLS: Row Level Security (RLS) diaktifkan pada tabel-tabel aplikasi di Supabase sehingga akses langsung lewat kunci anonim/publik dibatasi sesuai kebijakan keamanan tabel dan tidak mengekspos seluruh data lintas pengguna secara bebas.

## 6. Masalah yang Ditemui, Penyebab, dan Perbaikan
Masalah: Terjadi error kompilasi/tipe pada form dan Server Action jurnal (JurnalForm.tsx dan app/actions/murid.ts) serta Blocking Route saat memuat data sesi/riwayat jurnal di halaman /jurnal.

Penyebab: Ketidakselarasan tipe state/ekspor antar-aksi (JurnalFormState, ubahJurnalAction, loginMuridAction), jalur penulisan cabang return pada Server Action, dan pengambilan data dinamis tanpa isolasi <Suspense> di App Router.

Perbaikan: Menyelaraskan tipe state dan ekspor Server Action di app/actions/murid.ts, menyesuaikan penanganan state/error di JurnalForm.tsx, serta membungkus pengambilan data di app/jurnal/page.tsx dengan <Suspense> dan merapikan Navbar.

## 7. Bagian yang Belum Selesai
Penyempurnaan akhir beberapa alur pengujian/fitur admin, verifikasi skrip database.sql bersih di instance baru, dan penyelesaian seluruh commit hingga target minimal 12 commit serta push ke GitHub/Vercel.