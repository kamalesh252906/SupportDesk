const express = require('express');
const router = express.Router();
const { 
    createTicket, 
    getAllTickets, 
    getMyTickets, 
    getTicketById, 
    updateTicket, 
    assignTicket,
    getTicketStats,
    deleteTicket
} = require('../controllers/ticketController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('customer'), createTicket);
router.get('/', protect, authorize('support', 'manager'), getAllTickets);
router.get('/stats', protect, authorize('manager'), getTicketStats);
router.get('/my', protect, authorize('customer'), getMyTickets);
router.get('/:id', protect, getTicketById);
router.patch('/:id', protect, updateTicket);
router.patch('/:id/assign', protect, authorize('support', 'manager'), assignTicket);
router.delete('/:id', protect, deleteTicket);

module.exports = router;
