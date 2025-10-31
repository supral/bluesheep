// src/config/db.js
const mongoose = require('mongoose');

const connectDB = (dbUri) => {
    return mongoose.connect(dbUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
};

module.exports = connectDB;