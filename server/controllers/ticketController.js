const Ticket = require('../models/Ticket');

exports.getTickets = async (req, res) => {
    try {
        let query = {};
        if (req.user.role === 'support') {
            query = { $or: [{ assignedTo: req.user.id }, { assignedTo: null }] };
        }
        const tickets = await Ticket.find(query).populate('assignedTo', 'name email').sort({ createdAt: -1 });
        res.json(tickets);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

exports.getStats = async (req, res) => {
    try {
        const total = await Ticket.countDocuments();
        const open = await Ticket.countDocuments({ status: 'Open' });
        const closed = await Ticket.countDocuments({ status: 'Closed' });
        const high = await Ticket.countDocuments({ priority: 'High' });
        res.json({ total, open, closed, high });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

exports.assignTicket = async (req, res) => {
    try {
        const assignedTo = req.body.assignedTo || req.user.id;
        const ticket = await Ticket.findByIdAndUpdate(req.params.id, { assignedTo }, { new: true }).populate('assignedTo', 'name email');
        res.json(ticket);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { status, resolutionMethod } = req.body;
        const updateData = { status };
        if (resolutionMethod) updateData.resolutionMethod = resolutionMethod;
        
        const ticket = await Ticket.findByIdAndUpdate(req.params.id, updateData, { new: true });
        res.json(ticket);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

exports.deleteTicket = async (req, res) => {
    try {
        await Ticket.findByIdAndDelete(req.params.id);
        res.json({ message: 'Ticket removed' });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

exports.getTicketById = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
            .populate('assignedTo', 'name email')
            .populate('comments.user', 'name role');
        if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
        res.json(ticket);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

exports.syncTickets = async (req, res) => {
    try {
        const subjects = [
            "Payment failure on checkout",
            "Cannot login with Google Auth",
            "Subscription renewal issue",
            "Refund request for order #1422",
            "Incorrect billing amount on invoice",
            "Account locked after failed attempts",
            "How to change primary email address?",
            "Mobile app crashing on iPhone startup",
            "Slow loading times on main dashboard",
            "Missing invoices for previous month",
            "Unable to reset password via link",
            "Feature Request: Dark mode for web",
            "Unauthorized charge on credit card",
            "How to export ticket history to CSV?",
            "API key producing 401 Unauthorized",
            "Slack integration failing to sync",
            "Wrong currency displayed in checkout",
            "Double charge on monthly subscription",
            "Permission denied for new support agent",
            "Database connection timeout error"
        ];
        
        const descriptions = [
            "I tried to pay using my credit card but it says card declined. I checked with my bank and it seems fine.",
            "When I click 'Login with Google', it redirects me back to the login page without any error message.",
            "My subscription was supposed to renew today but it says 'Expired' in my account settings.",
            "The product arrived damaged. I would like to request a full refund for my purchase last Tuesday.",
            "I was charged $50 instead of $40 for the monthly plan. Please adjust the credit.",
            "I entered my password wrong three times and now I'm blocked. Please help me regain access.",
            "I want to update my primary email from gmail to outlook but I can't find the edit button.",
            "Ever since the last update, the app doesn't open past the splash screen on my iPhone 13.",
            "Everything is taking a very long time to load today. Is there an ongoing server issue?",
            "I can't see the PDF downloads for my previous month's invoices in the billing section.",
            "I click the link in the email but it says 'Token Expired' immediately every time.",
            "We really need a dark mode for the agent interface as we work late shifts often.",
            "I see a charge from your company that I did not authorize. Please investigate immediately.",
            "Is there a way to download all my previous tickets for auditing purposes?",
            "I am sending the correct header but getting a 401 error. Is the API key active?",
            "Tickets are no longer appearing in our #support-leads Slack channel. Please check the webhook.",
            "I am in the UK but the price is showing in USD. How do I switch to GBP?",
            "I was charged twice today for the same subscription. Please refund one of the charges.",
            "I added a new agent but they cannot see any tickets even though they are assigned.",
            "The system is throwing a 'Connection Timeout' error when I try to save ticket notes."
        ];

        const categories = [
            "Billing", "Technical", "Billing", "Billing", "Billing", 
            "Security", "General", "Technical", "Technical", "Billing",
            "Security", "Feature Request", "Security", "General", "Technical",
            "Technical", "General", "Billing", "Security", "Technical"
        ];

        const tickets = [];
        for (let i = 0; i < 100; i++) {
            const index = i % subjects.length;
            tickets.push({
                subject: subjects[index] + (i > 9 ? ` (${i})` : ''),
                description: descriptions[index],
                category: categories[index],
                status: i % 4 === 0 ? 'Closed' : (i % 3 === 0 ? 'In Progress' : 'Open'),
                priority: ['Low', 'Medium', 'High'][i % 2 === 0 ? (i % 3) : 2], // Favoring high priority for realism
                createdBy: {
                    name: `Customer ${i + 1}`,
                    email: `customer${i + 1}@example.com`
                }
            });
        }

        await Ticket.deleteMany({});
        await Ticket.insertMany(tickets);

        res.json({ message: '100 realistic tickets synced successfully' });
    } catch (err) {
        res.status(500).send('Sync failed');
    }
};

exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const ticket = await Ticket.findById(req.params.id);
        ticket.comments.push({ user: req.user.id, text });
        await ticket.save();
        const updatedTicket = await Ticket.findById(req.params.id).populate('comments.user', 'name role');
        res.json(updatedTicket);
    } catch (err) {
        res.status(500).send('Server error');
    }
};
