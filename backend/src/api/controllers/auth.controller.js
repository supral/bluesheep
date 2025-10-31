// src/controllers/auth.controller.js
const User = require('../../models/user.model');
const generateToken = require('../../utils/token');

// Function to send the token in a standardized response
const createSendToken = (user, statusCode, res) => {
    const token = generateToken(user._id);

    // Remove password from the output
    user.password = undefined;

    res.status(statusCode).json({
        status: 'success',
        token,
        data: {
            user,
        },
    });
};

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Check if all fields are present
        if (!name || !email || !password) {
            return res.status(400).json({ status: 'fail', message: 'Please provide name, email, and password.' });
        }

        // 2. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ status: 'fail', message: 'An account with this email already exists.' });
        }

        // 3. Create new user
        const newUser = await User.create({ name, email, password });

        // 4. Generate token and send response
        createSendToken(newUser, 201, res);

    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Something went wrong during registration.', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Check if email and password exist
        if (!email || !password) {
            return res.status(400).json({ status: 'fail', message: 'Please provide email and password.' });
        }

        // 2. Find user and explicitly include password for comparison
        const user = await User.findOne({ email }).select('+password');

        // 3. Check if user exists and password is correct
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ status: 'fail', message: 'Incorrect email or password.' });
        }

        // 4. If everything is ok, send token to client
        createSendToken(user, 200, res);
        
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Something went wrong during login.', error: error.message });
    }
};