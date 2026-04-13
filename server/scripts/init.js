const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const init = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/supportdesk');
        
        await User.deleteMany({});
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const manager = new User({
            name: 'Master Manager',
            email: 'manager@support.com',
            password: hashedPassword,
            role: 'manager'
        });

        const agent = new User({
            name: 'Support Pro',
            email: 'agent@support.com',
            password: hashedPassword,
            role: 'support'
        });

        await manager.save();
        await agent.save();

        console.log('✅ Users initialized:');
        console.log('Manager: manager@support.com / password123');
        console.log('Support: agent@support.com / password123');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

init();
