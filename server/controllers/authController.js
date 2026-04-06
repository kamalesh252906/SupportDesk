const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};

// @desc    Register new user
const registerUser = async (req, res) => {
    const { name, email, password, role } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    const user = await User.create({ name, email, password, role: role || 'customer' });
    if (user) {
        res.status(201).json({ 
            _id: user._id,
            token: generateToken(user._id), 
            role: user.role, 
            name: user.name 
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
};

// @desc    Authenticate user
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
        res.json({ 
            _id: user._id,
            token: generateToken(user._id), 
            role: user.role, 
            name: user.name 
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
};

// @desc    Get all support users (For Managers)
const getSupportUsers = async (req, res) => {
    const users = await User.find({ role: 'support' }).select('name email');
    res.json(users);
};

module.exports = { registerUser, loginUser, getSupportUsers };
