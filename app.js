const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const pesananRoutes = require('./routes/pesanan');

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/pesanan', pesananRoutes);

// Server
app.listen(3001, () => {
    console.log('Server berjalan di port 3001');
});