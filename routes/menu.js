
const express = require('express');
const router = express.Router();
const db = require('../config/db');
const multer = require('multer');
const path = require('path');

const { cekLogin, cekAdmin } = require('../middleware/auth');

// SETTING UPLOAD GAMBAR
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// READ - Melihat semua menu (pelanggan dan admin)
router.get('/', (req, res) => {
    db.query('SELECT * FROM menu', (err, result) => {
        if (err) {
            return res.status(500).json({
                message: 'Gagal mengambil menu'
            });
        }

        res.json(result);
    });
});

// CREATE - Menambah menu (khusus admin)
router.post('/', cekLogin, cekAdmin, upload.single('gambar'), (req, res) => {
    const { nama_menu, harga, deskripsi } = req.body;

    const gambar = req.file ? req.file.filename : null;

    db.query(
        'INSERT INTO menu (nama_menu, harga, deskripsi, gambar) VALUES (?, ?, ?, ?)',
        [nama_menu, harga, deskripsi, gambar],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Gagal menambahkan menu'
                });
            }

            res.json({
                message: 'Menu berhasil ditambahkan!'
            });
        }
    );
});

// UPDATE - Mengubah menu (khusus admin)
router.put('/:id', cekLogin, cekAdmin, upload.single('gambar'), (req, res) => {
    const { nama_menu, harga, deskripsi } = req.body;

    const gambar = req.file ? req.file.filename : null;

    db.query(
        'UPDATE menu SET nama_menu=?, harga=?, deskripsi=?, gambar=COALESCE(?, gambar) WHERE id=?',
        [nama_menu, harga, deskripsi, gambar, req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Gagal mengubah menu'
                });
            }

            res.json({
                message: 'Menu berhasil diubah!'
            });
        }
    );
});

// DELETE - Menghapus menu (khusus admin)
router.delete('/:id', cekLogin, cekAdmin, (req, res) => {
    db.query(
        'DELETE FROM menu WHERE id=?',
        [req.params.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Gagal menghapus menu'
                });
            }

            res.json({
                message: 'Menu berhasil dihapus!'
            });
        }
    );
});

module.exports = router;
