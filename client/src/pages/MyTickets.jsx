import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Search, Filter, RefreshCw, Calendar, Ticket as TicketIcon, Trash2 } from 'lucide-react';

const MyTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/tickets/my');
            setTickets(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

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

    useEffect(() => {
        fetchTickets();
    }, []);

    const filteredTickets = tickets.filter(t => {
        const matchesSearch = t.subject.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' ? true : t.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="pb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">My Tickets</h1>
                    <p className="text-text-muted mt-1">Track and manage all your support requests.</p>
                </div>
                <button onClick={fetchTickets} className="btn bg-white border border-border-color text-text-main hover:bg-bg-light shadow-sm">
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Refresh
                </button>
            </div>

            <div className="card mb-6 flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-1 relative w-full">
                    <input 
                        type="text" 
                        placeholder="Search tickets by subject..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-bg-light border border-border-color rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary text-text-main"
                    />
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
                </div>
                <div className="flex gap-2 items-center w-full md:w-auto">
                   <Filter size={18} className="text-text-muted hidden md:block" />
                   <select 
                        value={statusFilter} 
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full md:w-auto bg-bg-light border border-border-color rounded-lg px-4 py-2.5 text-text-main outline-none focus:border-primary"
                   >
                       <option value="All">All Statuses</option>
                       <option value="Open">Open</option>
                       <option value="In Progress">In Progress</option>
                       <option value="Closed">Closed</option>
                   </select>
                </div>
            </div>

            <div className="card">
                {loading ? <p className="text-center py-8 text-text-muted">Loading...</p> : (
                    <div className="table-container mt-0">
                        <table>
                            <thead>
                                <tr>
                                    <th>Ticket ID</th>
                                    <th>Subject</th>
                                    <th>Category</th>
                                    <th>Priority</th>
                                    <th>Status</th>
                                    <th>Created Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTickets.map(ticket => (
                                    <tr key={ticket._id}>
                                        <td className="text-primary font-bold">#{ticket._id.slice(-6).toUpperCase()}</td>
                                        <td className="font-semibold text-text-main">{ticket.subject}</td>
                                        <td className="text-text-main">{ticket.category}</td>
                                        <td>
                                            <span className={`inline-flex items-center text-xs font-medium px-2 py-1 rounded-md border ${ticket.priority === 'High' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                                {ticket.priority}
                                            </span>
                                        </td>
                                        <td><span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '-')}`}>{ticket.status}</span></td>
                                        <td>
                                            <div className="flex items-center gap-1.5 text-sm font-medium text-text-main">
                                                <Calendar size={14} className="text-text-muted" /> {new Date(ticket.createdAt).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <Link to={`/ticket/${ticket._id}`} className="btn px-4 py-1.5 text-sm bg-emerald-50 text-primary hover:bg-emerald-100 shadow-sm border border-emerald-100">View</Link>
                                                {ticket.status === 'Closed' && (
                                                    <button 
                                                        onClick={() => handleDelete(ticket._id)}
                                                        className="text-red-500 hover:text-red-700 transition-colors bg-red-50 p-1.5 rounded-md border border-red-100 shadow-sm"
                                                        title="Delete Ticket"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredTickets.length === 0 && <tr><td colSpan="7" className="text-center py-12 text-text-muted">No tickets match your filters.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyTickets;
