# Kasku

Aplikasi keuangan pribadi berbahasa Indonesia untuk mencatat uang secara manual. Data disimpan di localStorage browser pada perangkat yang sedang dipakai. Font, ikon, dan grafik tersedia secara lokal dalam paket produksi.

## Jalankan langsung

Ekstrak ZIP, buka terminal di folder Kasku, lalu jalankan perintah berikut dengan Python 3.

```bash
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Buka **http://localhost:8000**. Pada Windows, perintah Python dapat diganti dengan `py -3`. Alamat dan port perlu tetap sama agar browser membuka kumpulan data yang sama. Pilih **Mulai** untuk memasukkan nama dan saldo awal, atau **Isi data contoh** untuk mencoba transaksi bulan berjalan.

## Menjalankan dan mengubah kode sumber

Gunakan Node.js 22 LTS dan npm. Dari folder Kasku jalankan:

```bash
npm ci
npm run dev
```

Buka alamat yang tercetak di terminal. Untuk menguji PWA dari kode terbaru:

```bash
npm run build
npm run preview
```

## Pasang di HP dan gunakan offline

Unggah **isi folder dist** ke hosting statis dengan HTTPS. Buka URL tersebut sekali saat terhubung, tunggu halaman selesai dimuat, lalu gunakan menu browser **Instal aplikasi / Tambahkan ke layar utama**. Di Safari iPhone, gunakan **Bagikan → Tambah ke Layar Utama**. Setelah service worker menyimpan seluruh aset, Kasku dapat dibuka dan digunakan offline. Server pengembangan Vite tidak mendaftarkan service worker. HTTP localhost dapat dipakai untuk pengujian di perangkat yang menjalankan server. Untuk HP yang mengakses server komputer lewat jaringan lokal, gunakan HTTPS dengan sertifikat tepercaya.

## Struktur folder

- `src/main.tsx` — onboarding, Beranda, Transaksi, Dompet, Profil, penyimpanan data, dan navigasi.
- `src/Analytics.tsx` — analitik mingguan, bulanan, tahunan, perbandingan, catatan, dan kategori.
- `src/forms.tsx` — editor transaksi, akun, input cepat, dan penyesuaian saldo.
- `src/model.ts` — tipe data, perhitungan, data contoh, format Rupiah, tanggal Jakarta, validasi impor JSON/CSV.
- `src/ui.tsx` — komponen bersama, ilustrasi, ikon kategori, dialog, dan ringkasan.
- `src/style.css` — Tailwind dan gaya responsif.
- `src/env.d.ts` — tipe lingkungan Vite.
- `public/` — manifest serta ikon PWA 192 dan 512 piksel.
- `scripts/offline.mjs` — pembuatan service worker dan cache berdasarkan isi build.
- `dist/` — aplikasi produksi siap disajikan.
- `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js` — titik masuk dan konfigurasi.

## Cara memakai

1. **Catat transaksi** lewat tombol +. Pilih tipe, isi nominal, kategori, akun, tanggal dan catatan. Untuk transfer, pilih akun tujuan yang berbeda. Opsi **Catat cepat** menerima kalimat seperti `beli bakso 60000`. Periksa isian yang dihasilkan sebelum menyimpan.
2. **Ubah atau hapus** dengan menekan baris transaksi. Mengubah transaksi memperbarui saldo dan grafiknya. Menghapus transfer juga menghapus biaya admin terkait.
3. **Kelola akun** dari Dompet. Ketuk kartu akun untuk melihat riwayat, mengubah informasi, mengarsipkan, menambah saldo, mentransfer, atau menyesuaikan saldo sebenarnya. Akun arsip tetap muncul dalam riwayat dan total. Pilih **Edit akun → Aktifkan kembali** untuk memakainya lagi.
4. **Baca grafik** di Analitik. Pilih periode dengan panah. Ketuk kelompok batang atau pilih tanggal dari daftar di bawah grafik untuk membuka catatannya. Tampilan tahun merangkum tiap bulan. Jika periode sebelumnya bernilai nol, aplikasi memberi keterangan saat persentase perubahan tidak dapat dihitung.
5. **Atur anggaran** di Profil. Batas per kategori berlaku setiap bulan. Progres dihitung ulang dari transaksi bulan berjalan. Masukkan nol untuk menghapus batas tersebut.
6. **Cadangkan data** di Profil sebelum menghapus data browser atau berpindah perangkat. Cadangan JSON dan CSV memuat seluruh akun, nomor rekening lengkap bila diisi, transaksi, profil, dan anggaran. Simpan cadangan secara pribadi. Impor memerlukan konfirmasi dan mengganti data saat ini. Untuk CSV, gunakan format ekspor Kasku. Kolom pertama membedakan baris profil, akun, transaksi, dan anggaran.

## Aturan perhitungan

- Saldo akun dimulai dari saldo awal. Pemasukan menambah saldo, pengeluaran menguranginya. Transfer mengurangi saldo asal sebesar nominal ditambah biaya, dan menambah saldo tujuan sebesar nominal.
- Penyesuaian menyimpan selisih terhadap saldo tercatat dengan penanda khusus. Grafik arus kas mengecualikan penyesuaian dan pokok transfer. Biaya admin masuk pengeluaran pada akun asal dan kategori Biaya admin.
- Perubahan pada kartu Total Saldo mencakup penyesuaian. Selisih pada ringkasan arus kas hanya membandingkan pemasukan dengan pengeluaran.
- Saldo negatif diizinkan. Bar proporsi memakai saldo positif sebagai pembagi. Opsi sembunyikan saldo berlaku untuk kartu saldo, sedangkan transaksi dan arus kas tetap dapat dibaca.
- Minggu dimulai enam hari sebelum hari acuan. Bulan mengikuti bulan kalender. Tahun mengikuti tahun kalender. Periode pembanding selalu periode sebelumnya dengan satuan yang sama.
