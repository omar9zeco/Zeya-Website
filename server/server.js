const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cluster = require('cluster');
const os = require('os');
const path = require('path');
require('dotenv').config();

// Use clustering for high availability and load handling
// In production, this allows utilizing all CPU cores to handle requests
const numCPUs = os.cpus().length;

if (cluster.isMaster && process.env.NODE_ENV === 'production') {
    console.log(`Master ${process.pid} is running`);

    // Fork workers based on CPU cores
    for (let i = 0; i < numCPUs; i++) {
        cluster.fork();
    }

    cluster.on('exit', (worker, code, signal) => {
        console.log(`Worker ${worker.process.pid} died. Restarting...`);
        cluster.fork();
    });
} else {
    // Worker process or Development mode (single process)
    const app = express();
    const PORT = process.env.PORT || 3000;

    // --- Middleware ---
    // Security headers
    app.use(helmet());
    
    // Gzip compression for faster response times
    app.use(compression());
    
    // Logging
    app.use(morgan('dev'));
    
    // CORS configuration
    app.use(cors());
    
    // Body parsing
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // --- Routes ---
    app.use('/api/auth', require('./routes/auth'));
    app.use('/api/products', require('./routes/products'));
    app.use('/api/collections', require('./routes/collections'));
    app.use('/api/payment', require('./routes/payment'));
    app.use('/api/orders', require('./routes/orders'));

    // --- Serve Static Assets (Frontend) ---
    // Serve any static files from the 'dist' directory
    app.use(express.static(path.join(__dirname, '../dist')));

    // Handle React/Vue/SPA routing, return all requests to React app
    app.get('*', (req, res) => {
        if (!req.path.startsWith('/api')) {
            res.sendFile(path.join(__dirname, '../dist/index.html'));
        }
    });

    // --- Health Check ---
    app.get('/health', (req, res) => {
        res.status(200).json({ status: 'UP', worker: process.pid, timestamp: new Date() });
    });

    // --- Error Handling ---
    app.use((err, req, res, next) => {
        console.error(err.stack);
        res.status(500).json({ 
            error: 'Internal Server Error', 
            message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong' 
        });
    });

    // Start Server
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT} (Worker ${process.pid})`);
    });
}
