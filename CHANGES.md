# Perubahan UI — Sesuai Desain Mockup

## Yang Diubah

### 1. **Layout — Fixed Frame, No Scrolling**
- Semua halaman sekarang `fixed inset-0 overflow-hidden` — satu frame penuh tanpa scroll
- `html, body` di `globals.css` set `overflow: hidden; position: fixed`
- Konten di-center dengan `flex items-center justify-center`

### 2. **Lazy Loading Gambar**
- Semua `<Image>` pakai `loading="lazy"` kecuali gambar hero (pakai `priority`)
- Gambar hanya load saat halaman dibuka, bukan semua sekaligus

### 3. **Desain Per Halaman**

#### **Beranda (`/`)**
- Background: gradient ungu lavender
- Hero card: gradient biru-hijau dengan owl `owl_draw_teach.png`
- Menu grid: 2×3 dengan icon, deskripsi, dan tombol arrow
- Bottom nav: fixed di bawah

#### **Belajar Huruf (`/belajar`)**
- Background: gradient biru muda
- Header: ribbon pink di atas dengan teks "Belajar Huruf"
- Grid huruf: 5 kolom, centered, no scroll
- Modal detail: full-screen overlay dengan 2 kartu (huruf + contoh kata)

#### **Tebak Huruf (`/tebak`)**
- Background: gradient biru
- Header: ribbon biru dengan teks "Ayo, pilih huruf yang sesuai!"
- Kartu kata: centered dengan gambar placeholder
- Opsi: 3 kolom dengan warna berbeda (pink, biru, hijau)
- Progress bar: gradient biru

#### **Menulis Huruf (`/menulis`)**
- Background: gradient hijau
- Header: ribbon hijau "Ayo main sambil belajar!"
- Canvas: centered, border hijau dashed, max-width
- Nav huruf: prev/next dengan huruf besar di tengah

#### **Vokal & Konsonan (`/vokal`)**
- Background: gradient ungu
- Header: ribbon ungu
- Tabs: pink (vokal) dan biru (konsonan)
- Konten: centered, no scroll
- Vokal: 5 kartu besar horizontal
- Konsonan: grid 5 kolom

### 4. **Bottom Navigation**
- Fixed di setiap halaman (bukan component terpisah)
- Active state: background warna sesuai tema halaman + scale 105%
- Icon + label kecil

### 5. **Optimasi**
- Semua gambar owl pakai `loading="lazy"`
- Background decorative images pakai `loading="lazy"`
- Logo dan hero owl pakai `priority` untuk load cepat

## File yang Diubah

```
frontend/src/app/
├── layout.tsx          ← Hapus NavBar import, body tanpa wrapper
├── globals.css         ← Tambah overflow: hidden
├── page.tsx            ← Redesign beranda
├── belajar/page.tsx    ← Full-screen modal
├── tebak/page.tsx      ← Centered quiz
├── menulis/page.tsx    ← Centered canvas
└── vokal/page.tsx      ← Centered tabs

frontend/src/components/
└── TracingCanvas.tsx   ← Update styling
```

## Cara Test

```bash
cd frontend
npm run dev
```

Buka http://localhost:3000 — setiap halaman sekarang:
- ✅ Satu frame penuh tanpa scroll
- ✅ Konten centered
- ✅ Gambar lazy load
- ✅ Bottom nav fixed
- ✅ Sesuai desain mockup
