# LiterasiGizi App

Aplikasi mobile LiterasiGizi untuk Tugas Besar II3160 Teknologi Sistem Terintegrasi dan
II3140 Pengembangan Aplikasi Web dan Mobile, Kelompok Aiko. Aplikasi ini membantu anak
SD belajar gizi seimbang lewat jalur belajar bertahap, kuis adaptif, poin, lencana, dan
misi harian, dengan akun yang dikelola orang tua.

Dibangun dengan React Native (Expo SDK 58) dan Expo Router. Tampilan dibuat ramah anak:
font Fredoka, warna pastel, maskot Jeru si Jeruk dan stiker makanan per topik (digambar
sendiri dengan `react-native-svg`), serta jalur belajar berbentuk peta. Data diambil dari microservice
LiterasiGizi di STB: `https://aiko.stei.site/api` (repo backend:
<https://github.com/jackoluciano/aiko>).

## Menjalankan aplikasi

Prasyarat: Node.js 20 atau lebih baru, dan aplikasi **Expo Go** versi terbaru di HP
(App Store atau Play Store).

```bash
git clone https://github.com/eskrimikan/literasi-gizi-app.git
cd literasi-gizi-app
npm install
npx expo start
```

Pindai QR code yang muncul memakai kamera iPhone atau aplikasi Expo Go di Android. HP dan
laptop sebaiknya berada di jaringan yang sama. Kalau tidak bisa, jalankan
`npx expo start --tunnel`.

Untuk mencoba di browser: `npx expo start --web`.

Alamat API bisa diganti tanpa mengubah kode dengan membuat file `.env` dari `.env.example`.

## Mengunduh APK

APK rilis dibangun dengan EAS Build (profil `preview` di `eas.json`):

```bash
npm i -g eas-cli
eas login
eas build -p android --profile preview
```

Link unduhan APK: _(diisi setelah build selesai)_

Nilai `.env` tidak ikut ke server EAS, jadi alamat API untuk APK ditulis di blok `env`
pada `eas.json`.

## Akun demo

Akun ini berasal dari script seed backend (`node scripts/seed.js`) dan hanya berisi data uji.

| Peran | Login | Kredensial |
|---|---|---|
| Orang tua | Email dan password | `demo.parent@aiko.test` / `Demo12345!` |
| Anak (kelas 3) | Nama pengguna dan PIN | `demo_kid` / `1234` |

Akun orang tua baru juga bisa dibuat langsung dari layar Daftar.

## Fitur dan layar

Ada dua mode, mengikuti aturan di makalah: akun dibuat dan dikelola orang tua (Pasal 25 UU
No. 27 Tahun 2022 tentang Pelindungan Data Pribadi), sedangkan anak masuk memakai nama
pengguna dan PIN yang dibuat orang tuanya.

| Layar | Mode | Endpoint yang dipakai |
|---|---|---|
| Login orang tua | Belum login | `POST /auth/login` |
| Daftar orang tua (form dengan validasi dan persetujuan orang tua) | Belum login | `POST /auth/register` |
| Masuk sebagai anak | Belum login | `POST /auth/child-login` |
| Tab Anak: daftar profil anak | Orang tua | `GET /players` |
| Tambah profil anak (form dengan validasi) | Orang tua | `POST /players` |
| Jalur belajar anak, hapus profil | Orang tua | `GET /players/{id}`, `GET /players/{id}/path`, `DELETE /players/{id}` |
| Materi modul | Orang tua, anak | `GET /modules/{id}` |
| Kuis adaptif dengan penjelasan jawaban | Orang tua, anak | `POST /quizzes/{moduleId}/start`, `POST /quizzes/{sessionId}/answer` |
| Hasil kuis: skor, poin, level, modul terbuka, misi | Orang tua, anak | hasil dari endpoint answer |
| Hasil kuis: tantangan kartu pangan (data gizi dari CekJajan) | Orang tua, anak | aiko-int `GET /int/quiz-cards` |
| Tab Jeru: ruang peliharaan Jeru, beri makan (Nutri-Level dari CekJajan), ganti latar | Anak (orang tua lewat hasil kuis) | aiko-int `GET /int/food-choices`, `GET /players/{id}/badges`, `/progress` |
| Popup energi sebelum kuis dan popup hadiah lencana | Orang tua, anak | data Jeru di HP, `GET /players/{id}/badges` |
| Tab Aku: koleksi avatar dari lencana | Anak | `GET /players/{id}/badges` |
| Tab Progres: level, misi harian (centang oleh orang tua), penguasaan topik, lencana | Orang tua | `GET /players/{id}/progress`, `/badges`, `/missions`, `POST /missions/{id}/check` |
| Tab Progres: bacaan untuk orang tua (artikel dari JejakTumbuh) | Orang tua | aiko-int `GET /int/reading` |
| Tab Akun: profil dan status layanan (termasuk status aiko-int) | Orang tua | data sesi, aiko-int `GET /int/health` |
| Tab Peta: jalur belajarku | Anak | `GET /players/{id}/path` |
| Tab Lencana: poin, misi, lencana | Anak | `GET /players/{id}/progress`, `/badges`, `/missions` |
| Tab Aku | Anak | data sesi |

Navigasi memakai stack (login, materi, kuis, hasil) dan tab (Anak, Progres, Akun untuk orang
tua; Peta, Jeru, Lencana, Aku untuk anak). Halaman untuk orang tua dan anak dilindungi
dengan `Stack.Protected`, jadi anak tidak bisa membuka halaman milik orang tua.

Token login disimpan terenkripsi di HP dengan `expo-secure-store`. Kalau token kedaluwarsa
(respons 401), aplikasi otomatis kembali ke layar login.

## Struktur folder

```text
src/
  app/                    layar (Expo Router: setiap file adalah satu halaman)
    _layout.js            root stack dan pembatasan akses per peran
    login.js, register.js, child-login.js
    (parent)/             tab mode orang tua: anak, progres, akun
    (child)/              tab mode anak: belajar, lencana, profil
    tambah-anak.js
    jalur/[playerId].js
    modul/[moduleId].js
    kuis/[moduleId].js
    hasil.js
  services/
    ApiService.js         semua pemanggilan API (LiterasiGizi dan aiko-int)
    config.js             alamat API inti dan aiko-int
    jeru.js               aturan energi, makan, dan sakit Jeru
    cosmetics.js          avatar dan latar yang terbuka dari lencana
    storage.js            penyimpanan token
  context/AuthContext.js  sesi login orang tua dan anak
  hooks/usePartner.js     status kartu mitra (memuat, ok, kosong, mitra mati)
  components/             komponen UI, jalur belajar, progres, kartu mitra (PartnerCards.js), ruang Jeru (PetView.js, JeruGate.js, AvatarPicker.js, rewardArt.js)
  utils/                  validasi form, label, dialog
__tests__/                tes Jest (ApiService, PartnerApi, usePartner, validasi form)
```

## ApiService dan integrasi antarkelompok

`src/services/ApiService.js` adalah satu-satunya tempat aplikasi memanggil API:

- `AuthApi`, `PlayerApi`, `ContentApi`, `LearningApi`, `ProgressApi`: microservice
  LiterasiGizi milik kelompok sendiri (`https://aiko.stei.site/api`).
- `PartnerApi`: data kelompok lain, diambil lewat layanan integrasi **aiko-int**
  (`https://aiko-int.stei.fun/api`, repo <https://github.com/jackoluciano/aiko-int>).

```text
App LiterasiGizi --(token login)--> aiko-int (VM) --> CekJajan     (penilaian gizi minuman)
                                                  --> JejakTumbuh  (artikel gizi dan tumbuh kembang)
                                                  --> aiko-core    (cek token)
```

| Fungsi | Endpoint aiko-int | Dipakai di |
|---|---|---|
| `PartnerApi.quizCards()` | `GET /int/quiz-cards` | Tantangan kartu pangan di layar hasil kuis |
| `PartnerApi.reading(token, topic, limit)` | `GET /int/reading?topic=&limit=` | Bacaan untuk orang tua di tab Progres |
| `PartnerApi.foodChoices()` | `GET /int/food-choices` | Makanan di ruang Jeru |
| `PartnerApi.health()` | `GET /int/health` | Status layanan di tab Akun |

Aplikasi hanya memanggil aiko-int dengan token login LiterasiGizi, jadi tidak ada API key
kelompok lain yang tersimpan di dalam aplikasi. Alamat aiko-int diatur lewat
`EXPO_PUBLIC_INT_URL`.

`PartnerApi` tidak pernah melempar error. Kalau aiko-int atau mitra mati, kartu
menampilkan pesan "Layanan mitra sedang tidak tersedia" dan tombol coba lagi, sementara
bagian aplikasi lain tetap berjalan. Kalau token ditolak (401), pengguna otomatis keluar.

## Ruang Jeru (gamifikasi)

Gamifikasi dari makalah: maskot Jeru adalah peliharaan yang ikut belajar bersama anak.

- **Tab Jeru** (mode anak) berisi ruang Jeru: Jeru di tengah, level dan energi di atas,
  dan empat makanan di atas meja di bawah. Orang tua membukanya dari layar hasil kuis.
- **Energi:** setiap selesai satu kuis (lulus atau tidak), energi Jeru berkurang 40. Di layar
  hasil muncul ajakan memberi makan, yang boleh dilewati dengan "Nanti".
- **Gerbang kuis:** kuis butuh energi minimal 60 (tiga makanan bergizi dari energi kosong).
  Kalau energi kurang atau Jeru sedang sakit, kuis berikutnya tidak bisa dimulai dan muncul
  popup untuk memberi makan atau merawat Jeru. Batas 60 ditandai garis di bar energi.
- **Makanan:** 16 jenis (8 bergizi, 8 kurang bergizi), empat tampil acak di meja dan diganti
  setiap Jeru makan. Nutri-Level tiap makanan dinilai CekJajan lewat aiko-int. Level sengaja
  tidak ditulis di kartu, supaya anak menebak dulu; levelnya baru muncul melayang setelah
  makanan diberikan. A/B bergizi
  (+20 energi), C/D kurang bergizi (+10 energi). C/D dua kali berturut-turut belum berefek,
  yang ketiga membuat Jeru sakit. Jeru sembuh setelah dua makanan bergizi.
- **Hadiah lencana:** setiap lencana baru memunculkan popup dan membuka satu avatar profil
  (tab Aku) dan satu latar ruang Jeru: polos, titik, plus, pola makanan, langit, pelangi,
  taman, pantai, sampai rumah Jeru di lencana kedelapan.
- Status Jeru, avatar, latar, dan penilaian CekJajan terakhir disimpan di HP per profil anak,
  jadi ruang Jeru tetap bisa dipakai saat offline.

Logika ada di `src/services/jeru.js` dan `src/services/cosmetics.js` (fungsi murni, diuji di
`__tests__/`). Tampilan ada di `src/components/PetView.js`, `JeruGate.js`, `AvatarPicker.js`,
dan ilustrasinya di `rewardArt.js`.

## Pengujian

```bash
npm test                 # menjalankan semua tes
npm run test:coverage    # tes dengan laporan coverage
```

Tes ada di folder `__tests__/`: pemanggilan API inti, `PartnerApi` (sukses, 401, server
error, jaringan putus, encoding URL), status kartu mitra, aturan Jeru, hadiah lencana, dan
validasi form (email, password, nama pengguna, PIN, profil anak). Hasil terakhir disimpan di
`bukti/jest-output.txt`.

## Batasan

- Semua data anak adalah data uji.
- Fitur Kelas & Tantangan Sekolah untuk guru belum tersedia karena belum ada di backend.
