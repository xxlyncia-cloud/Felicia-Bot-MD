const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion
} = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const pino = require('pino');
const fs = require('fs');

// ==========================================
// KONFIGURASI UTAMA (WAJIB DIISI!)
// ==========================================
const OWNER_NUMBER = '6285143014791'; // Ganti dengan nomor WA kamu (awalan 62, tanpa + atau spasi)
const BOT_NUMBER = '6285792806395';   // Ganti dengan nomor WA yang dijadikan BOT (untuk Pairing Code)
const STORE_NAME = 'HITOTSU STORE'; // Nama Toko kamu
const PREFIX = ''; // Tanpa awalan titik (No-Prefix)
// ==========================================

const DB_FILE = './database.json';
const readDB = () => JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
const saveDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session_store');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04']
    });

    // Otomatis memunculkan Pairing Code di Console Panel jika belum login
    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(BOT_NUMBER.trim());
                console.log('\n========================================');
                console.log(`🔑 KODE PAIRING BOT ANDA : ${code}`);
                console.log('========================================\n');
            } catch (err) {
                console.log('Gagal meminta pairing code, pastikan BOT_NUMBER benar:', err);
            }
        }, 3000);
    }

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = new Boom(lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Koneksi terputus, mencoba menghubungkan ulang...', shouldReconnect);
            if (shouldReconnect) startBot();
        } else if (connection === 'open') {
            console.log(`✅ ${STORE_NAME} - Bot Store MD Berhasil Online!`);
        }
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
const from = msg.key.remoteJid;

        const isGroup = from.endsWith('@g.us');
        const sender = isGroup ? (msg.key.participant || msg.key.remoteJid) : from;

        const senderNumber = (sender || '').split('@')[0].split(':')[0];

        console.log(`[DEBUG] Sender Asli: ${sender} | Terbaca: ${senderNumber} | OWNER_NUMBER: ${OWNER_NUMBER}`);

        const OWNER_LIST = [OWNER_NUMBER.replace(/[^0-9]/g, ''), '70017345429738']; // Ganti angka kedua dengan angka 'Terbaca:' dari Console

const isOwner = OWNER_LIST.includes(senderNumber) || msg.key.fromMe;

        const body = msg.message.conversation ||
                     msg.message.extendedTextMessage?.text ||
                     msg.message.imageMessage?.caption || '';

        const db = readDB();
        const args = body.trim().split(/ +/);
        const command = args[0].toLowerCase();
        const text = args.slice(1).join(' ');

        const reply = (teks) => sock.sendMessage(from, { text: teks }, { quoted: msg });

        // 1. AUTO-RESPON KATALOG (Tanpa prefix, cukup ketik nama produk)
        const foundProduct = db.products.find(p => p.key.toLowerCase() === body.toLowerCase().trim());
        if (foundProduct) {
            return reply(foundProduct.respon);
        }

        // 2. DAFTAR PERINTAH BOT
        switch (command) {
            case `${PREFIX}menu`:
            case `${PREFIX}help`: {
                const menuText = `👋 Halo! Selamat datang di *${STORE_NAME}*\n\n` +
                    `🛒 *MENU PELANGGAN*\n` +
                    `• *${PREFIX}list* — Lihat katalog produk\n` +
                    `• *${PREFIX}payment* — Metode pembayaran & QRIS\n\n` +
                    `👑 *MENU OWNER*\n` +
                    `• *${PREFIX}addlist* nama | deskripsi\n` +
                    `• *${PREFIX}updatelist* nama | deskripsi baru\n` +
                    `• *${PREFIX}dellist* nama\n` +
                    `• *${PREFIX}setpay* teks payment baru\n` +
                    `• *${PREFIX}setqris* link_gambar_qris\n` +
                    `• *${PREFIX}proses* catatan (reply pesan buyer)\n` +
                    `• *${PREFIX}done* catatan (reply pesan buyer)\n` +
                    `• *${PREFIX}open* / *${PREFIX}close* (Buka/Tutup Grup)`;
                reply(menuText);
                break;
            }

            case `${PREFIX}list`:
            case `${PREFIX}katalog`: {
                if (db.products.length === 0) return reply('Maaf, katalog produk saat ini masih kosong.');

                const now = new Date();
                const jam = now.toLocaleTimeString('id-ID', {
                    timeZone: 'Asia/Makassar',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false
                }).replace(/\./g, ':');

                const tanggal = now.toLocaleDateString('id-ID', {
                    timeZone: 'Asia/Makassar',
                    weekday: 'long',
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                });

                const userTag = senderNumber;

                let teks = `🍓 ⁺˖ *${STORE_NAME}* ˖⁺ 🍰\n`;
                teks += `   ╰─ _sweet & trusted store_ ─╯\n\n`;
                teks += `╭──・ ₊˚ *user* : @${userTag}\n`;
                teks += `│ 🧁 *time* : ${jam} WITA\n`;
                teks += `╰ 🍓 *date* : ${tanggal}\n\n`;
                teks += `Haii! Selamat datang di menu *${STORE_NAME}* 🎀\n`;
                teks += `Silakan pilih *snack / item* yang kamu mau yaa:\n\n`;
                teks += `╭─── ⋆˚✿ *MENU KATALOG* ✿˚⋆ ───\n`;

                const sortedProducts = [...db.products].sort((a, b) => a.key.localeCompare(b.key));
                sortedProducts.forEach((p) => {
                    teks += `│ 🍰 ₊˚ ${p.key}\n`;
                });

                teks += `╰────────────────────\n\n`;
                teks += `˖⁺ 💌 *Cara order:* ketik nama item di atas.\n`;
                teks += `˖⁺ 💳 Ketik *payment* untuk bayar.`;

                await sock.sendMessage(from, {
                    text: teks,
                    mentions: [sender]
                }, { quoted: msg });
                break;
            }

            case `${PREFIX}payment`:
            case `${PREFIX}pay`:
            case `${PREFIX}qris`: {
                if (db.qris && db.qris.startsWith('http')) {
                    await sock.sendMessage(from, {
                        image: { url: db.qris },
                        caption: db.payment
                    }, { quoted: msg });
                } else {
                    reply(db.payment);
                }
                break;
            }

            // --- FITUR KHUSUS OWNER ---
            case `${PREFIX}addlist`: {
                if (!isOwner) return reply('❌ Perintah ini khusus Owner!');
                if (!text.includes('|')) return reply(`Format salah!\nContoh:\n*${PREFIX}addlist* netflix | 1 Bulan Shared : Rp25.000`);
                const [key, ...responArr] = text.split('|');
                const cleanKey = key.trim();
                const cleanRespon = responArr.join('|').trim();

                if (db.products.some(p => p.key.toLowerCase() === cleanKey.toLowerCase())) {
                    return reply(`Produk *${cleanKey}* sudah ada! Gunakan *${PREFIX}updatelist* untuk mengubahnya.`);
                }
                db.products.push({ key: cleanKey, respon: cleanRespon });
                saveDB(db);
                reply(`✅ Produk *${cleanKey}* berhasil ditambahkan!`);
                break;
            }

            case `${PREFIX}updatelist`: {
                if (!isOwner) return reply('❌ Perintah ini khusus Owner!');
                if (!text.includes('|')) return reply(`Format salah!\nContoh:\n*${PREFIX}updatelist* netflix | Harga baru Rp30.000`);
                const [key, ...responArr] = text.split('|');
                const cleanKey = key.trim();
                const cleanRespon = responArr.join('|').trim();

                const index = db.products.findIndex(p => p.key.toLowerCase() === cleanKey.toLowerCase());
                if (index === -1) return reply(`Produk *${cleanKey}* tidak ditemukan di list.`);
                db.products[index].respon = cleanRespon;
                saveDB(db);
                reply(`✅ Produk *${cleanKey}* berhasil diperbarui!`);
                break;
            }

            case `${PREFIX}dellist`: {
                if (!isOwner) return reply('❌ Perintah ini khusus Owner!');
                if (!text) return reply(`Masukkan nama produk!\nContoh: *${PREFIX}dellist* netflix`);
                const index = db.products.findIndex(p => p.key.toLowerCase() === text.toLowerCase().trim());
                if (index === -1) return reply('Produk tidak ditemukan.');
                db.products.splice(index, 1);
                saveDB(db);
                reply(`🗑️ Produk *${text.trim()}* berhasil dihapus.`);
                break;
            }

            case `${PREFIX}setpay`: {
                if (!isOwner) return reply('❌ Perintah ini khusus Owner!');
                if (!text) return reply(`Masukkan teks payment baru!\nContoh: *${PREFIX}setpay* DANA: 0812345 A/N Budi`);
                db.payment = text;
                saveDB(db);
                reply('✅ Teks metode pembayaran berhasil diubah!');
                break;
            }

            case `${PREFIX}setqris`: {
                if (!isOwner) return reply('❌ Perintah ini khusus Owner!');
                if (!text.startsWith('http')) return reply(`Masukkan link gambar QRIS yang valid (awalan http/https)!\nKamu bisa upload foto QRIS ke imgbb.com atau telegraph lalu salin direct link-nya.\n\nKetik *${PREFIX}setqris hapus* untuk menghapus gambar QRIS.`);
                if (text.toLowerCase() === 'hapus') {
                    db.qris = '';
                    saveDB(db);
                    return reply('🗑️ Gambar QRIS berhasil dihapus.');
                }
                db.qris = text.trim();
                saveDB(db);
                reply('✅ Gambar QRIS berhasil disimpan! Coba ketik *.payment* untuk mengecek.');
                break;
            }

            case `${PREFIX}proses`: {
                if (!isOwner) return reply('❌ Perintah ini khusus Owner!');
                const waktu = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' });
                const teksProses = `⏳ *TRANSAKSI DIPROSES*\n\n` +
                    `📅 Waktu : ${waktu} WITA\n` +
                    `📝 Catatan : ${text || 'Pesanan sedang diproses, harap tunggu sebentar ya!'}\n\n` +
                    `_Mohon tidak spam agar proses berjalan lancar._`;
                reply(teksProses);
                break;
            }

            case `${PREFIX}done`: {
                if (!isOwner) return reply('❌ Perintah ini khusus Owner!');
                const waktu = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' });
                const teksDone = `✅ *TRANSAKSI SELESAI (DONE)*\n\n` +
                    `📅 Waktu : ${waktu} WITA\n` +
                    `📝 Catatan : ${text || 'Pesanan telah selesai! Terima kasih sudah berbelanja.'}\n\n` +
                    `Ditunggu next ordernya di *${STORE_NAME}*! 🙏`;
                reply(teksDone);
                break;
            }

            case `${PREFIX}open`: {
                if (!isGroup) return reply('Fitur ini hanya untuk di dalam grup!');
                if (!isOwner) return reply('❌ Khusus Owner!');
                await sock.groupSettingUpdate(from, 'not_announcement');
                reply('🔓 Grup telah *DIBUKA*. Semua member sekarang bisa mengirim pesan.');
                break;
            }

            case `${PREFIX}close`: {
                if (!isGroup) return reply('Fitur ini hanya untuk di dalam grup!');
                if (!isOwner) return reply('❌ Khusus Owner!');
                await sock.groupSettingUpdate(from, 'announcement');
                reply('🔒 Grup telah *DITUTUP*. Hanya admin yang bisa mengirim pesan.');
                break;
            }
        }
    });
}

startBot();
