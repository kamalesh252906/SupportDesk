import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RefreshCw, LayoutList, CheckSquare, AlertTriangle, MessageSquare, ClipboardCheck, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const SupportDashboard = () => {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('Workspace'); // Workspace or Pool
    const [filter, setFilter] = useState('All');

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/tickets');
            setTickets(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        setLoading(true);
        try {
            await api.post('/tickets/sync');
            fetchTickets();
            toast.success('Support Queue Refreshed with 100 API Tickets!');
        } catch (error) {
            toast.error('Failed to refresh queue');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const filteredTickets = tickets.filter(t => {
        const matchesView = view === 'Pool' ? (!t.assignedTo) : (t.assignedTo?._id === user?.id);
        const matchesFilter = filter === 'All' ? true : t.priority === filter;
        return matchesView && matchesFilter;
    });

    const assignToMe = async (id) => {
        try {
            await api.patch(`/tickets/${id}/assign`);
            fetchTickets();
            toast.success('Ticket claimed successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error assigning ticket');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this ticket?')) {
            try {
                await api.delete(`/tickets/${id}`);
                fetchTickets();
                toast.success('Ticket deleted successfully');
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete ticket');
            }
        }
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">Support Command Center</h1>
                    <p className="text-text-muted mt-1">Focusing on {view === 'Pool' ? 'Unassigned Ticket Pool' : 'Your Personal Workspace'}.</p>
                </div>
                <div className="flex flex-wrap gap-3 items-center">
                    <div className="bg-emerald-50/50 p-1 rounded-lg flex border border-border-color">
                        <button 
                            onClick={() => setView('Workspace')} 
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'Workspace' ? 'bg-white shadow-sm text-primary font-bold' : 'text-text-muted hover:text-text-main'}`}
                        >
                            My Workspace
                        </button>
                        <button 
                            onClick={() => setView('Pool')} 
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${view === 'Pool' ? 'bg-white shadow-sm text-primary font-bold' : 'text-text-muted hover:text-text-main'}`}
                        >
                            Ticket Pool
                        </button>
                    </div>
                    <select value={filter} onChange={(e) => setFilter(e.target.value)} className="btn bg-white border border-border-color text-sm text-text-main">
                        <option value="All">All Priority</option>
                        <option value="High">High Only</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                    <button onClick={handleSync} className="btn btn-primary flex items-center gap-2">
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh Tickets</span>
                    </button>
                </div>
            </div>

            <div className="card">
                {loading ? <p className="text-text-muted text-center py-8">Loading queues...</p> : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Subject & Ticket ID</th>
                                    <th>Customer</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Assigned To</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTickets.map(ticket => (
                                    <tr key={ticket._id}>
                                        <td>
                                            <div className="font-semibold text-text-main">{ticket.subject}</div>
                                            <div className="text-xs text-text-muted mt-1 uppercase">#{ticket._id} • {ticket.category}</div>
                                        </td>
                                        <td className="text-text-main">{ticket.createdBy?.name || 'Customer'}</td>
                                        <td>
                                            <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md font-medium ${ticket.priority === 'High' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                                                {ticket.priority === 'High' && <AlertTriangle size={12} />}
                                                {ticket.priority}
                                            </span>
                                        </td>
                                        <td><span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '-')}`}>{ticket.status}</span></td>
                                        <td>{ticket.assignedTo?.name ? <span className="font-medium text-text-main">{ticket.assignedTo.name}</span> : <span className="text-danger italic text-sm">Unassigned</span>}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <Link to={`/ticket/${ticket._id}`} className="btn px-3 py-1.5 bg-emerald-50 text-primary hover:bg-emerald-100" title="View Conversation"><MessageSquare size={16} /></Link>
                                                {!ticket.assignedTo && <button onClick={() => assignToMe(ticket._id)} className="btn px-3 py-1.5 bg-emerald-100 text-emerald-800 hover:bg-emerald-200"><ClipboardCheck size={16} /> Claim</button>}
                                                {ticket.status === 'Closed' && (
                                                    <button 
                                                        onClick={() => handleDelete(ticket._id)}
                                                        className="btn px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100"
                                                        title="Delete Ticket"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredTickets.length === 0 && <tr><td colSpan="6" className="text-center p-8 text-text-muted">No tickets in this view.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SupportDashboard;
