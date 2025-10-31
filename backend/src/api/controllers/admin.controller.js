const User = require('../../models/user.model');

/**
 * @desc    Get all users from the database
 * @route   GET /api/v1/admin/users
 * @access  Private/Admin
 */
exports.getAllUsers = async (req, res, next) => {
    try {
        // .find() with no arguments fetches all documents in the collection
        const users = await User.find();

        res.status(200).json({
            status: 'success',
            results: users.length,
            data: {
                users,
            },
        });
    } catch (error) {
        // Pass errors to the global error handler
        next(error);
    }
};