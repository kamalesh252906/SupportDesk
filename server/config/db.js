const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            family: 4,               // Force IPv4 (helps on some Windows/DNS configurations)
            serverSelectionTimeoutMS: 10000 // Error out after 10s instead of long hang
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Error Details: ${error.message}`);
        console.log("-----------------------------------------");
        console.log("💡 TIP: If you see 'querySrv ECONNREFUSED', your internet DNS is blocking Atlas.");
        console.log("Please try changing your DNS to 8.8.8.8 (Google) or use a direct connection string.");
        console.log("-----------------------------------------");
        process.exit(1);
    }
};

module.exports = connectDB;
