# Felicia-Bot-MD   25 Desember 2026
# 🛒 Bot WhatsApp Store MD

Script bot WhatsApp Multi-Device khusus **Store** menggunakan **Node.js**, **@whiskeysockets/baileys**, dan database lokal **JSON**. Dioptimalkan untuk dijalankan di **Panel Pterodactyl** dengan sistem *Pairing Code* otomatis dan mode **No-Prefix** (tanpa titik).

## ✨ Fitur Utama
- **Auto-Respon Katalog**: Pembeli cukup ketik nama produk tanpa titik untuk melihat harga.
- **No-Prefix Mode**: Perintah langsung jalan tanpa awalan `.` (contoh: `list`, `payment`).
- **Auto Pairing Code**: Kode pairing langsung muncul otomatis di Console Panel saat di-*Start*.
- **Atur via WhatsApp**: Tambah/edit/hapus produk, ubah teks payment, dan pasang link QRIS langsung dari chat.
- **Manajemen Grup**: Buka & tutup grup langsung lewat bot.

---

## 📋 Daftar Perintah

### 🛍️ Pelanggan
| Perintah | Fungsi |
| :--- | :--- |
| `menu` / `help` | Menampilkan daftar menu bot |
| `list` / `katalog` | Menampilkan daftar semua produk |
| `payment` / `pay` / `qris` | Menampilkan metode pembayaran & QRIS |
| *(nama produk)* | Menampilkan detail harga produk tertentu |

### 👑 Owner Only
| Perintah | Contoh Penggunaan |
| :--- | :--- |
| `addlist` | `addlist netflix \| 1 Bulan Shared : Rp25.000` |
| `updatelist` | `updatelist netflix \| Harga baru Rp30.000` |
| `dellist` | `dellist netflix` |
| `setpay` | `setpay DANA: 08123456789 A/N Nama` |
| `setqris` | `setqris https://link-gambar-qris.com/qris.jpg` |
| `proses` | `proses` atau `proses Pesanan segera dikirim` |
| `done` | `done` atau `done Terima kasih sudah order` |
| `open` / `close` | Membuka / menutup grup (khusus di grup) |

---

## 🚀 Cara Pasang di Panel Pterodactyl

1. Upload file `index.js`, `package.json`, dan `database.json` ke **File Manager** panel.
2. Buka file `index.js`, lalu sesuaikan bagian **KONFIGURASI UTAMA**:
   - `OWNER_NUMBER` : Nomor WhatsApp pribadi kamu (awalan `62`).
   - `BOT_NUMBER` : Nomor WhatsApp yang dijadikan bot (untuk *pairing code*).
   - `STORE_NAME` : Nama toko kamu.
3. Di tab **Startup**, pastikan versi **Node.js minimal v18 / v20** dan main file adalah `index.js`.
4. Buka tab **Console**, lalu klik **Start**.
5. Tunggu hingga **Kode Pairing** muncul, lalu tautkan di aplikasi WhatsApp HP (**Perangkat Tautan > Tautkan dengan nomor telepon**).

---

## ⚠️ Catatan Penting
- Gunakan repository **Private** di GitHub agar nomor telepon dan data store tetap aman.
- Jangan upload folder `node_modules/` dan `session_store/` ke GitHub (sudah dicegah oleh `.gitignore`).
