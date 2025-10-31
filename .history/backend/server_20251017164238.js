// server.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./src/config/db');
const mainRouter = require('./src/routes');
const errorHandler = require('./src/middleware/errorHandler');
const errorHandler = require('./src/middleware/error.middleware'); // Corrected path

// ... all other app setup (cors, express.json, routes) ...

// Use the global error handling middleware as the last piece of middleware
app.use(errorHandler);
// Load environment variables from .env file
dotenv.config();

// Initialize Express app
const app = express();

// --- Core Middleware ---
// Enable Cross-Origin Resource Sharing
app.use(cors());
// Enable JSON body parsing
app.use(express.json());
// Enable URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));


// --- API Routes ---
// Health check endpoint to verify server is running
app.get('/', (req, res) => {
    res.status(200).json({ message: 'BlueSheep LMS API is running.' });
});

// Mount the main router for all API endpoints under /api/v1
app.use('/api/v1', mainRouter);


// --- Error Handling ---
// Handle 404 Not Found errors for any unhandled routes
app.all('*', (req, res) => {
    res.status(404).json({ status: 'fail', message: `Can't find ${req.originalUrl} on this server!` });
});

[cite_start]// Use the global error handling middleware [cite: 71]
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
        process.exit(1); // Exit process with failure
    }
};

startServer();