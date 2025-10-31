 
// server.js (Example)
const express = require('express');
const cors = require('cors');
const mainRouter = require('./src/routes'); // Importing the main router

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
// All routes from the index.js file will be prefixed with /api/v1
app.use('/api/v1', mainRouter);

// ... other server setup like database connection and error handling ...

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});