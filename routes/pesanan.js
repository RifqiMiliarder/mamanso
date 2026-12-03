const express = require('express');
const router = express.Router();

const db = require('../config/db');
const { cekLogin } = require('../middleware/auth');

router.post('/checkout', cekLogin, (req, res) => {
    const { nama_pelanggan, alamat, items } = req.body;

    if (!nama_pelanggan || !alamat || !items || items.length === 0) {
        return res.status(400).json({
            message: 'Data pesanan belum lengkap'
        });
    }

    let total = 0;
    let selesai = 0;
    let daftarMenu = [];
    let gagal = false;

    items.forEach((item) => {
        db.query(
            'SELECT id, harga FROM menu WHERE id = ?',
            [item.menu_id],
            (err, result) => {
                if (err || result.length === 0) {
                    if (!gagal) {
                        gagal = true;
                        return res.status(400).json({
                            message: 'Menu tidak ditemukan'
                        });
                    }
                    return;
                }

                const jumlah = Number(item.jumlah);

                if (!Number.isInteger(jumlah) || jumlah <= 0) {
                    if (!gagal) {
                        gagal = true;
                        return res.status(400).json({
                            message: 'Jumlah pesanan tidak valid'
                        });
                    }
                    return;
                }

                const harga = Number(result[0].harga);

                total += harga * jumlah;

                daftarMenu.push({
                    menu_id: result[0].id,
                    jumlah: jumlah,
                    harga: harga
                });

                selesai++;

                if (selesai === items.length && !gagal) {
                    db.query(
                        `INSERT INTO pesanan
                        (nama_pelanggan, alamat, total_harga)
                        VALUES (?, ?, ?)`,
                        [nama_pelanggan, alamat, total],
                        (err, hasil) => {
                            if (err) {
                                return res.status(500).json({
                                    message: 'Gagal menyimpan pesanan'
                                });
                            }

                            const pesananId = hasil.insertId;

                            const values = daftarMenu.map(item => [
                                pesananId,
                                item.menu_id,
                                item.jumlah,
                                item.harga
                            ]);

                            db.query(
                                `INSERT INTO detail_pesanan
                                (pesanan_id, menu_id, jumlah, harga)
                                VALUES ?`,
                                [values],
                                (err) => {
                                    if (err) {
                                        return res.status(500).json({
                                            message: 'Gagal menyimpan detail pesanan'
                                        });
                                    }

                                    res.json({
                                        message: 'Pesanan berhasil dibuat!',
                                        pesanan_id: pesananId,
                                        total_harga: total
                                    });
                                }
                            );
                        }
                    );
                }
            }
        );
    });
});

module.exports = router;
