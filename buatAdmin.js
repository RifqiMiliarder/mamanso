
require('dotenv').config();

const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function ubahAdmin() {
    const nama = 'Admin MAMANSO';
    const email = 'admin@gmail.com';
    const password = 'admin123';

    const hash = await bcrypt.hash(password, 10);

    db.query(
        "SELECT id FROM users WHERE role = 'admin' LIMIT 1",
        (err, result) => {
            if (err) {
                console.log(err);
                return db.end();
            }

            if (result.length > 0) {
                db.query(
                    'UPDATE users SET nama=?, email=?, password=? WHERE id=?',
                    [nama, email, hash, result[0].id],
                    (err) => {
                        if (err) console.log(err);
                        else console.log('Akun admin berhasil diubah!');
                        db.end();
                    }
                );
            } else {
                db.query(
                    'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
                    [nama, email, hash, 'admin'],
                    (err) => {
                        if (err) console.log(err);
                        else console.log('Admin berhasil dibuat!');
                        db.end();
                    }
                );
            }
        }
    );
}

ubahAdmin();
