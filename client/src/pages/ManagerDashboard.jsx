import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { BarChart3, Users, Ticket, CheckSquare, TrendingUp, AlertCircle, UserPlus, Filter as FilterIcon, Trash2, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const ManagerDashboard = () => {
    const [tickets, setTickets] = useState([]);
    const [agents, setAgents] = useState([]);
    const [stats, setStats] = useState({ total: 0, open: 0, closed: 0, high: 0, progress: 0 });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ status: 'All', agentId: 'All' });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [ticketsRes, statsRes, agentsRes] = await Promise.all([
                api.get('/tickets'),
                api.get('/tickets/stats'),
                api.get('/auth/support')
            ]);
            setTickets(ticketsRes.data);
            setStats(statsRes.data);
            setAgents(agentsRes.data);
        } catch (error) {
            console.error('Error fetching manager data', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        setLoading(true);
        try {
            await api.post('/tickets/sync');
            fetchData();
            toast.success('Refreshed Successfully');
        } catch (error) {
            toast.error('Failed to sync tickets');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAssign = async (ticketId, agentId) => {
        try {
            await api.patch(`/tickets/${ticketId}/assign`, { assignedTo: agentId });
            fetchData();
            toast.success('Ticket assigned successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to assign ticket');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this ticket?')) {
            try {
                await api.delete(`/tickets/${id}`);
                // Refresh data to update stats and list
                fetchData();
                toast.success('Ticket deleted successfully');
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete ticket');
            }
        }
    };

    const filteredTickets = tickets.filter(t => {
        const matchesStatus = filter.status === 'All' ? true : t.status === filter.status;
        const matchesAgent = filter.agentId === 'All' ? true : t.assignedTo?._id === filter.agentId;
        return matchesStatus && matchesAgent;
    });

    return (
        <div className="pb-8">
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-text-main">Manager Command Center</h1>
                    <p className="text-text-muted mt-1">Real-time oversight of support operations and team distribution.</p>
                </div>
                <button 
                    onClick={handleSync}
                    disabled={loading}
                    className="btn btn-primary flex items-center gap-2"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    Refresh Tickets
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[
                    { label: 'Total Tickets', val: stats.total, icon: <Ticket className="text-primary" />, borderColor: 'border-l-primary' },
                    { label: 'Open Tickets', val: stats.open, icon: <TrendingUp className="text-amber-500" />, borderColor: 'border-l-amber-500' },
                    { label: 'Closed Tickets', val: stats.closed, icon: <CheckSquare className="text-emerald-500" />, borderColor: 'border-l-emerald-500' },
                    { label: 'High Priority', val: stats.high, icon: <AlertCircle className="text-red-500" />, borderColor: 'border-l-red-500' }
                ].map((s, i) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i} className={`card border-l-4 ${s.borderColor}`}>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">{s.label}</span>
                            {s.icon}
                        </div>
                        <div className="text-3xl items-center font-bold text-text-main">{s.val}</div>
                    </motion.div>
                ))}
            </div>

            {/* Main Table & Controls */}
            <div className="card">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-border-color pb-4">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-text-main"><BarChart3 size={20} className="text-primary" /> All Tickets & Assignments</h3>
                    
                    <div className="flex flex-wrap gap-2 text-text-main">
                        <select 
                            value={filter.status} 
                            onChange={(e) => setFilter({...filter, status: e.target.value})}
                            className="btn bg-bg-light border border-border-color text-sm py-2"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Closed">Closed</option>
                        </select>
                        <select 
                            value={filter.agentId} 
                            onChange={(e) => setFilter({...filter, agentId: e.target.value})}
                            className="btn bg-bg-light border border-border-color text-sm py-2"
                        >
                            <option value="All">All Agents</option>
                            {agents.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}
                        </select>
                    </div>
                </div>

                {loading ? <p className="text-center py-8 text-text-muted">Syncing data...</p> : (
                    <div className="table-container mt-0">
                        <table>
                            <thead>
                                <tr>
                                    <th>Subject</th>
                                    <th>Customer</th>
                                    <th>Status</th>
                                    <th>Agent Assignment</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTickets.map(t => (
                                    <tr key={t._id}>
                                        <td>
                                            <div className="font-semibold text-text-main">{t.subject}</div>
                                            <div className="text-xs text-text-muted mt-1 uppercase">#{t._id} • {t.priority}</div>
                                        </td>
                                        <td className="text-text-main">{t.createdBy?.name || 'Customer'}</td>
                                        <td><span className={`badge badge-${t.status.toLowerCase().replace(' ', '-')}`}>{t.status}</span></td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <select 
                                                    className="p-1.5 text-xs border border-border-color bg-white rounded-md text-text-main outline-none focus:border-primary focus:ring-1 focus:ring-primary min-w-[120px]"
                                                    value={t.assignedTo?._id || ''}
                                                    onChange={(e) => handleAssign(t._id, e.target.value)}
                                                >
                                                    <option value="">-- Unassigned --</option>
                                                    {agents.map(a => (
                                                        <option key={a._id} value={a._id}>{a.name}</option>
                                                    ))}
                                                </select>
                                                {t.assignedTo && <UserPlus size={14} className="text-primary" />}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-3">
                                                <Link to={`/ticket/${t._id}`} className="text-primary hover:text-secondary font-semibold text-sm underline-offset-2 hover:underline">Monitor</Link>
                                                {t.status === 'Closed' && (
                                                    <button 
                                                        onClick={() => handleDelete(t._id)}
                                                        className="text-red-500 hover:text-red-700 transition-colors bg-red-50 p-1.5 rounded-md border border-red-100"
                                                        title="Delete Ticket"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredTickets.length === 0 && <tr><td colSpan="5" className="text-center p-8 text-text-muted">No tickets found matching current view.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Agents Management Section */}
            <div className="card mt-8">
                <div className="flex justify-between items-center mb-6 border-b border-border-color pb-4">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-text-main"><Users size={20} className="text-primary" /> Active Support Agents</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {agents.map(agent => (
                        <div key={agent._id} className="p-4 rounded-xl border border-border-color bg-bg-light hover:shadow-md transition-all flex flex-col gap-3">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                    <div className="bg-primary/10 text-primary p-2 rounded-full"><Users size={18} /></div>
                                    <div>
                                        <div className="font-bold text-text-main">{agent.name}</div>
                                        <div className="text-xs text-text-muted">{agent.email}</div>
                                    </div>
                                </div>
                                <button 
                                    onClick={async () => {
                                        if(window.confirm(`Delete agent ${agent.name}?`)) {
                                            try {
                                                await api.delete(`/auth/${agent._id}`);
                                                fetchData();
                                                toast.success('Agent removed successfully');
                                            } catch (e) { toast.error('Delete failed'); }
                                        }
                                    }}
                                    className="p-1.5 hover:bg-red-100 text-red-500 rounded-md transition-colors"
                                ><Trash2 size={16} /></button>
                            </div>
                            <div className="flex justify-between items-center text-xs mt-2 border-t border-border-color pt-3">
                                <span className="font-bold uppercase text-primary">Status: Active</span>
                                <span className="text-text-muted">ID: {agent._id.slice(-6)}</span>
                            </div>
                        </div>
                    ))}
                    {agents.length === 0 && <p className="text-center col-span-full py-8 text-text-muted">No agents found.</p>}
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
