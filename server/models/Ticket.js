const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
    subject: { type: String, required: true },
    description: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['Open', 'In Progress', 'Closed'], 
        default: 'Open' 
    },
    priority: { 
        type: String, 
        enum: ['Low', 'Medium', 'High'], 
        default: 'Medium' 
    },
    category: {
        type: String,
        enum: ['Billing', 'Technical', 'General', 'Feature Request', 'Security'],
        default: 'General'
    },
    createdBy: { 
        name: { type: String, default: 'Public User' },
        email: { type: String, default: 'public@user.com' }
    },
    assignedTo: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        default: null
    },
    resolutionMethod: {
        type: String,
        enum: ['Phone', 'Chat', 'Email', 'Interface'],
        default: 'Interface'
    },
    comments: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        text: { type: String },
        createdAt: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Ticket', TicketSchema);
