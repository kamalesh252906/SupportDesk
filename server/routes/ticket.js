const express = require('express');
const router = express.Router();
const { getTickets, getStats, assignTicket, updateStatus, deleteTicket, syncTickets, addComment, getTicketById } = require('../controllers/ticketController');
const auth = require('../middleware/auth');

router.get('/', auth, getTickets);
router.get('/stats', auth, getStats);
router.get('/:id', auth, getTicketById);
router.patch('/:id/assign', auth, assignTicket);
router.patch('/:id/status', auth, updateStatus);
router.patch('/:id/comment', auth, addComment);
router.delete('/:id', auth, deleteTicket);
router.post('/sync', auth, syncTickets);

module.exports = router;
