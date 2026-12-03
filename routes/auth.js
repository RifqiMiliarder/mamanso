
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { cekLogin } = require('../middleware/auth');

// REGISTER PELANGGAN
router.post('/register', async (req, res) => {
    const { nama, email, password } = req.body;

    const hash = await bcrypt.hash(password, 10);

    db.query(
        'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
        [nama, email, hash, 'pelanggan'],
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: 'Register gagal'
                });
            }

            res.json({
                message: 'Register berhasil!'
            });
        }
    );
});

// LOGIN ADMIN DAN PELANGGAN
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    db.query(
        'SELECT * FROM users WHERE email = ?',
        [email],
        async (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Kesalahan database'
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    message: 'Email tidak ditemukan'
                });
            }

            const user = result[0];

            const cocok = await bcrypt.compare(
                password,
                user.password
            );

            if (!cocok) {
                return res.status(401).json({
                    message: 'Password salah'
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    role: user.role
                },
                process.env.JWT_SECRET,
                { expiresIn: '1d' }
            );

            res.json({
                message: 'Login berhasil!',
                token: token,
                role: user.role,
                nama: user.nama
            });
        }
    );
});

// PROFIL PENGGUNA
router.get('/profile', cekLogin, (req, res) => {
    db.query(
        'SELECT id, nama, email, role FROM users WHERE id = ?',
        [req.user.id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: 'Gagal mengambil profil'
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    message: 'Pengguna tidak ditemukan'
                });
            }

            res.json({
                message: 'Profil berhasil diambil!',
                user: result[0]
            });
        }
    );
});

module.exports = router;
