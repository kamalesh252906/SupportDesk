import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, Clock, CheckCircle, List, Trash2 } from 'lucide-react';

const CustomerDashboard = () => {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const { data } = await api.get('/tickets/my');
                setTickets(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchTickets();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this ticket?')) {
            try {
                await api.delete(`/tickets/${id}`);
                setTickets(tickets.filter(t => t._id !== id));
            } catch (error) {
                console.error(error);
                alert('Failed to delete ticket');
            }
        }
    };

    const stats = {
        total: tickets.length,
        open: tickets.filter(t => t.status === 'Open' || t.status === 'In Progress').length,
        closed: tickets.filter(t => t.status === 'Closed').length
    };

    return (
        <div className="pb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">Hello, {user?.name}! 👋</h1>
                    <p className="text-text-muted mt-1">Here is what's happening with your support tickets.</p>
                </div>
                <Link to="/customer/create-ticket" className="btn btn-primary">
                    <PlusCircle size={18} /> New Ticket
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="card flex items-center gap-4 border-l-4 border-l-blue-500">
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-xl"><List size={24} /></div>
                    <div>
                        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Total Tickets</div>
                        <div className="text-3xl font-bold text-text-main">{stats.total}</div>
                    </div>
                </div>
                <div className="card flex items-center gap-4 border-l-4 border-l-amber-500">
                    <div className="bg-amber-50 text-amber-600 p-3 rounded-xl"><Clock size={24} /></div>
                    <div>
                        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Open & In Progress</div>
                        <div className="text-3xl font-bold text-text-main">{stats.open}</div>
                    </div>
                </div>
                <div className="card flex items-center gap-4 border-l-4 border-l-emerald-500">
                    <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl"><CheckCircle size={24} /></div>
                    <div>
                        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Closed</div>
                        <div className="text-3xl font-bold text-text-main">{stats.closed}</div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="border-b border-border-color pb-4 mb-4 flex justify-between items-center">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-text-main">Recent Tickets</h3>
                    <Link to="/customer/my-tickets" className="text-primary hover:text-secondary text-sm font-semibold hover:underline underline-offset-2">View All</Link>
                </div>
                {loading ? <p className="text-center py-8 text-text-muted">Loading tickets...</p> : (
                    <div className="table-container mt-0">
                        <table>
                            <thead>
                                <tr>
                                    <th>Subject</th>
                                    <th>Category</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tickets.slice(0, 5).map(ticket => (
                                    <tr key={ticket._id}>
                                        <td className="font-semibold text-text-main">{ticket.subject}</td>
                                        <td className="text-text-main">{ticket.category}</td>
                                        <td>
                                            <span className={`inline-flex items-center justify-center text-xs font-medium px-2.5 py-1 rounded-md border ${ticket.priority === 'High' ? 'bg-red-50 text-red-700 border-red-200' : ticket.priority === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                                {ticket.priority}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                                                {ticket.status}
                                            </span>
                                        </td>
                                        <td className="text-sm font-medium text-text-main">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                                            <div className="flex items-center gap-3">
                                                <Link to={`/ticket/${ticket._id}`} className="text-primary hover:text-secondary font-semibold text-sm hover:underline underline-offset-2">View</Link>
                                                {ticket.status === 'Closed' && (
                                                    <button 
                                                        onClick={() => handleDelete(ticket._id)}
                                                        className="text-red-500 hover:text-red-700 transition-colors bg-red-50 p-1.5 rounded-md border border-red-100"
                                                        title="Delete Ticket"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                    </tr>
                                ))}
                                {tickets.length === 0 && <tr><td colSpan="6" className="text-center py-12 text-text-muted">No tickets found. Consider creating a new ticket!</td></tr>}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomerDashboard;
