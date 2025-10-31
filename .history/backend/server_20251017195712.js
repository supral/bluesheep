// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./src/config/db');
const mainRouter = require('./src/api/routes'); // Correctly points to /src/routes/index.js
const errorHandler = require('./src/api/middlewares/error.middleware');

// Load environment variables from .env file
dotenv.config();

// Initialize Express app
const app = express();

// --- Core Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// --- API Routes ---
// Health check endpoint
app.get('/', (req, res) => {
    res.status(200).json({ message: 'BlueSheep LMS API is running.' });
});

// Mount the main router. All traffic to /api will be handled by it.
app.use('/api', mainRouter);


// --- Error Handling ---
// Handle 404 Not Found errors
app.use('*', (req, res, next) => {
    res.status(404).json({ status: 'fail', message: `Can't find ${req.originalUrl} on this server!` });
});

// Use the global error handling middleware
app.use(errorHandler);


// --- Start Server ---
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        [cite_start]// Connect to the database before starting the server [cite: 75]
        await connectDB(process.env.DB_URI);
        console.log('MongoDB connected successfully.');
        
        app.listen(PORT, () => {
            console.log(`Server is listening on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to connect to MongoDB', error);
        process.exit(1);
    }
};

startServer();