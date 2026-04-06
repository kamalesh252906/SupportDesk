const Ticket = require('../models/Ticket');
const User = require('../models/User');

// @desc    Create a new ticket
// POST /api/tickets
const createTicket = async (req, res) => {
    const { subject, description, category, priority } = req.body;

    const ticket = await Ticket.create({
        subject,
        description,
        category,
        priority,
        createdBy: req.user._id
    });

    res.status(201).json(ticket);
};

// @desc    Get all tickets (Manager/Support)
// GET /api/tickets
const getAllTickets = async (req, res) => {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    const tickets = await Ticket.find(filter)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name')
        .sort({ createdAt: -1 });
    res.json(tickets);
};

// @desc    Get user's tickets (Customer)
// GET /api/tickets/my
const getMyTickets = async (req, res) => {
    const tickets = await Ticket.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json(tickets);
};

// @desc    Get ticket by ID
// GET /api/tickets/:id
const getTicketById = async (req, res) => {
    const ticket = await Ticket.findById(req.params.id)
        .populate('createdBy', 'name email')
        .populate('assignedTo', 'name')
        .populate('comments.user', 'name role');

    if (ticket) {
        res.json(ticket);
    } else {
        res.status(404).json({ message: 'Ticket not found' });
    }
};

// @desc    Update ticket (Assign/Status/Reply)
// PATCH /api/tickets/:id
const updateTicket = async (req, res) => {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
    }

    const { status, assignedTo, comment } = req.body;

    if (status === 'Closed') {
        if (!ticket.comments || ticket.comments.length === 0) {
            return res.status(400).json({ message: 'Cannot close ticket without customer-support conversation' });
        }
    }

    if (status) ticket.status = status;
    if (assignedTo) ticket.assignedTo = assignedTo;
    
    if (comment) {
        ticket.comments.push({
            user: req.user._id,
            content: comment
        });
    }

    const updatedTicket = await ticket.save();
    res.json(updatedTicket);
};

// @desc    Assign ticket to support
// PATCH /api/tickets/:id/assign
const assignTicket = async (req, res) => {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
    }

    ticket.assignedTo = req.body.assignedTo || req.user._id;
    ticket.status = 'In Progress';

    const updatedTicket = await ticket.save();
    res.json(updatedTicket);
};

// @desc    Get Ticket Stats (Manager)
// GET /api/tickets/stats
const getTicketStats = async (req, res) => {
    const total = await Ticket.countDocuments();
    const open = await Ticket.countDocuments({ status: 'Open' });
    const progress = await Ticket.countDocuments({ status: 'In Progress' });
    const closed = await Ticket.countDocuments({ status: 'Closed' });
    const high = await Ticket.countDocuments({ priority: 'High' });

    res.json({ total, open, progress, closed, high });
};

// @desc    Delete a ticket
// DELETE /api/tickets/:id
const deleteTicket = async (req, res) => {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
        return res.status(404).json({ message: 'Ticket not found' });
    }

    // Optional: Only allow the creator or a manager/support to delete?
    // User wants "automatically show the option to delete the ticket" once it's resolved.
    
    await Ticket.deleteOne({ _id: req.params.id });
    res.json({ message: 'Ticket removed' });
};

module.exports = {
    createTicket,
    getAllTickets,
    getMyTickets,
    getTicketById,
    updateTicket,
    assignTicket,
    getTicketStats,
    deleteTicket
};
