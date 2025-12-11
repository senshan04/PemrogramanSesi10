// =========================================================
// API KATALOG BUKU
// Dibuat menggunakan Node.js dan Express
// =========================================================

// --- BAGIAN A: INISIALISASI DAN DATA SIMULASI ---
const express = require('express');
const app = express();
const port = 3000;

let buku = [];
let pesanan = [];

app.use(express.json());

// --- BAGIAN B: DEFINISI ENDPOINT (API ROUTES) ---

// ENDPOINT 1: MENAMBAH BUKU
app.post('/buku', (req, res) => {
    const { judul, penulis, stok } = req.body;

    if (!stok || stok <= 0) {
        return res.status(400).json({
            message: 'Gagal menambahkan buku. Jumlah stok (tiket) harus lebih dari 0.'
        });
    }

    const newBuku = {
        id: buku.length + 1,
        judul,
        penulis,
        stok
    };

    buku.push(newBuku);
    res.status(201).json({
        message: 'Buku berhasil ditambahkan',
        data: newBuku
    });
});

// ENDPOINT 2: MENCARI BUKU
app.get('/buku', (req, res) => {
    res.status(200).json(buku);
});

// ENDPOINT 3: UPDATE STOK
app.put('/buku/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { stokBaru } = req.body;

    const bookIndex = buku.findIndex(b => b.id === id);

    if (bookIndex === -1) {
        return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }

    if (!stokBaru || stokBaru <= 0) {
        return res.status(400).json({
            message: 'Pembaruan gagal. Stok baru harus lebih dari 0.'
        });
    }

    buku[bookIndex].stok = stokBaru;

    res.status(200).json({
        message: 'Stok buku berhasil diperbarui',
        data: buku[bookIndex]
    });
});

// ENDPOINT 4: MEMBUAT PESANAN
app.post('/pesan', (req, res) => {
    const { bukuId, jumlah } = req.body;
    const book = buku.find(b => b.id === bukuId);

    if (!book) {
        return res.status(404).json({ message: 'ID Buku tidak valid.' });
    }

    if (jumlah > book.stok || jumlah <= 0) {
        return res.status(400).json({
            message: `Stok tidak mencukupi atau jumlah pesanan tidak valid. Stok saat ini: ${book.stok}`
        });
    }

    book.stok -= jumlah;

    const newPesanan = {
        id: pesanan.length + 1,
        bukuId,
        judul: book.judul,
        jumlah,
        status: 'pending'
    };

    pesanan.push(newPesanan);

    res.status(201).json({
        message: 'Pesanan berhasil dibuat. Menunggu konfirmasi.',
        data: newPesanan
    });
});

// ENDPOINT 5: KONFIRMASI PESANAN
app.put('/pesanan/konfirmasi/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const orderIndex = pesanan.findIndex(p => p.id === id);

    if (orderIndex === -1) {
        return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    if (pesanan[orderIndex].status === 'confirmed') {
        return res.status(200).json({ message: 'Pesanan sudah dikonfirmasi sebelumnya.' });
    }

    pesanan[orderIndex].status = 'confirmed';

    res.status(200).json({
        message: 'Pesanan berhasil dikonfirmasi!',
        data: pesanan[orderIndex]
    });
});

// --- BAGIAN C: MENJALANKAN SERVER ---
app.listen(port, () => {
    console.log(`Server berjalan di: http://localhost:${port}`);
    console.log("Gunakan Postman/Insomnia untuk menguji API.");
});
