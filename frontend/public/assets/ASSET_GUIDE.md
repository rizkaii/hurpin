# Panduan Asset untuk Designer

## Struktur Folder

```
public/assets/
├── characters/          → Karakter maskot (burung hantu Hurpin)
│   ├── mascot.svg       → Pose default
│   ├── mascot-happy.svg → Pose senang (jawaban benar)
│   └── mascot-sad.svg   → Pose sedih (jawaban salah)
│
├── letters/             → Gambar huruf dan asosiasi kata
│   ├── a.svg            → Huruf A (dekoratif)
│   ├── apel.svg         → Gambar apel (untuk asosiasi huruf A)
│   ├── b.svg            → Huruf B
│   ├── bola.svg         → Gambar bola
│   └── ... (semua huruf a-z)
│
├── sounds/              → File audio
│   ├── a.mp3            → Suara huruf A
│   ├── b.mp3            → Suara huruf B
│   └── ... (semua huruf a-z)
│
├── backgrounds/         → Background halaman
│   ├── home-bg.svg      → Background halaman utama
│   ├── learn-bg.svg     → Background halaman belajar
│   └── game-bg.svg      → Background halaman game
│
└── ui/                  → Elemen UI
    ├── btn-primary.svg  → Tombol utama
    ├── btn-secondary.svg→ Tombol sekunder
    ├── star.svg         → Bintang (reward)
    └── star-empty.svg   → Bintang kosong
```

## Spesifikasi

### Ukuran yang Disarankan
- Karakter maskot: 256x256px (SVG preferred)
- Huruf dekoratif: 128x128px
- Gambar asosiasi kata: 200x200px
- Background: 1080x1920px (mobile portrait)
- Tombol: scalable SVG

### Format
- Gambar: SVG (preferred) atau PNG dengan transparansi
- Audio: MP3 (44.1kHz, mono, ~2 detik per huruf)

### Catatan
- Semua gambar harus child-friendly dan colorful
- Font di gambar huruf harus rounded/friendly
- Background harus soft/pastel agar tidak mengganggu konten
- Audio harus jelas dan pelan (untuk anak-anak)

## Cara Mengganti Asset

1. Taruh file di folder yang sesuai
2. Pastikan nama file sama persis dengan yang ada di `src/config/assets.json`
3. Jika ingin menambah/mengubah mapping, edit file `src/config/assets.json`
4. Restart dev server

## Daftar Kata per Huruf (untuk gambar asosiasi)

| Huruf | Kata    | File yang dibutuhkan |
|-------|---------|---------------------|
| A     | Apel    | apel.svg            |
| B     | Bola    | bola.svg            |
| C     | Ceri    | ceri.svg            |
| D     | Dadu    | dadu.svg            |
| E     | Elang   | elang.svg           |
| F     | Foto    | foto.svg            |
| G     | Gajah   | gajah.svg           |
| H     | Hari    | hari.svg            |
| I     | Ikan    | ikan.svg            |
| J     | Jambu   | jambu.svg           |
| K     | Kucing  | kucing.svg          |
| L     | Lebah   | lebah.svg           |
| M     | Mango   | mango.svg           |
| N     | Nanas   | nanas.svg           |
| O     | Onta    | onta.svg            |
| P     | Panda   | panda.svg           |
| Q     | Quran   | quran.svg           |
| R     | Rusa    | rusa.svg            |
| S     | Sapi    | sapi.svg            |
| T     | Topi    | topi.svg            |
| U     | Ular    | ular.svg            |
| V     | Vas     | vas.svg             |
| W     | Wortel  | wortel.svg          |
| X     | Xilofon | xilofon.svg         |
| Y     | Yoyo    | yoyo.svg            |
| Z     | Zebra   | zebra.svg           |
