
const jwt = require('jsonwebtoken');

// CEK LOGIN
function cekLogin(req, res, next) {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({
            message: 'Token tidak ditemukan'
        });
    }

    try {
        const decoded = jwt.verify(
            token.replace('Bearer ', ''),
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (err) {
        res.status(401).json({
            message: 'Token tidak valid'
        });
    }
}

// CEK ADMIN
function cekAdmin(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            message: 'Akses khusus admin!'
        });
    }

    next();
}

module.exports = { cekLogin, cekAdmin };
