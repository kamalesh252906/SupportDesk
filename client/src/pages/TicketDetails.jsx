import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, User, Send, Clock, BadgeCheck, Trash2, Phone, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const TicketDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [ticket, setTicket] = useState(null);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [isCalling, setIsCalling] = useState(false);

    const handleCall = () => {
        setIsCalling(true);
        setTimeout(() => {
            if (window.confirm('Call with customer finished. Do you want to mark this ticket as resolved via phone?')) {
                updateStatus('Closed', 'Phone');
            }
            setIsCalling(false);
        }, 3000);
    };

    const fetchTicket = async () => {
        try {
            const { data } = await api.get(`/tickets/${id}`);
            setTicket(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTicket();
    }, [id]);

    const handleComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;
        try {
            await api.patch(`/tickets/${id}/comment`, { text: comment });
            setComment('');
            fetchTicket();
            toast.success('Reply sent');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error adding comment');
        }
    };

    const updateStatus = async (newStatus, resolutionMethod = 'Interface') => {
        try {
            await api.patch(`/tickets/${id}/status`, { status: newStatus, resolutionMethod });
            fetchTicket();
            toast.success(`Ticket marked as ${newStatus}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Error updating status');
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this ticket?')) {
            try {
                await api.delete(`/tickets/${id}`);
                toast.success('Ticket deleted successfully');
                navigate(-1);
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete ticket');
            }
        }
    };

    if (loading) return <div className="p-8 text-center text-text-muted">Loading Ticket Details...</div>;
    if (!ticket) return <div className="p-8 text-center text-danger">Ticket not found.</div>;

    return (
        <div className="max-w-5xl mx-auto">
            {isCalling && (
                <div className="fixed inset-0 bg-primary/95 z-[100] flex flex-col items-center justify-center text-white backdrop-blur-md">
                    <div className="w-32 h-32 bg-white/10 rounded-full flex items-center justify-center animate-pulse mb-8 border border-white/20">
                        <Phone size={64} className="animate-bounce" />
                    </div>
                    <h2 className="text-4xl font-bold mb-3 tracking-tight">Calling {ticket.createdBy?.name}...</h2>
                    <p className="opacity-70 text-xl font-medium">{ticket.createdBy?.email}</p>
                    <div className="mt-12 flex gap-3">
                        <div className="h-3 w-3 bg-white rounded-full animate-bounce"></div>
                        <div className="h-3 w-3 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                        <div className="h-3 w-3 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    </div>
                </div>
            )}
            <button onClick={() => navigate(-1)} className="btn bg-transparent border-none p-0 mb-6 text-text-muted hover:text-text-main flex items-center gap-2">
                <ArrowLeft size={20} /> Back to Dashboard
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="card">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h1 className="text-2xl font-bold text-text-main">{ticket.subject}</h1>
                                <p className="text-text-muted uppercase text-sm mt-1">#{ticket._id}</p>
                            </div>
                            <span className={`badge badge-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                                {ticket.status}
                            </span>
                        </div>
                        <div className="bg-bg-light p-6 rounded-lg border border-border-color mb-6">
                            <p className="whitespace-pre-wrap leading-relaxed text-text-main">{ticket.description}</p>
                        </div>

                        <div className="border-t border-border-color pt-6 mt-6">
                            <h3 className="mb-4 font-semibold text-lg">Conversation</h3>
                            <div className="flex flex-col gap-4">
                                {ticket.comments.map((c, i) => (
                                    <div key={i} className={`flex gap-4 ${c.user?.role === 'customer' ? 'flex-row' : 'flex-row-reverse text-right'}`}>
                                        <div className={`p-4 rounded-xl max-w-[80%] border ${c.user?.role === 'customer' ? 'bg-emerald-50 border-emerald-100' : 'bg-white border-border-color'}`}>
                                            <p className="text-sm font-bold mb-1 text-text-main">
                                                {c.user?.name} <span className="font-normal text-xs text-text-muted">({c.user?.role})</span>
                                            </p>
                                            <p className="text-text-main">{c.text}</p>
                                            <p className="text-xs text-text-muted mt-2">{new Date(c.createdAt).toLocaleString()}</p>
                                        </div>
                                    </div>
                                ))}
                                {ticket.comments.length === 0 && (
                                    <div className="text-center p-6 text-text-muted border border-dashed border-border-color rounded-lg">
                                        No conversation yet.
                                    </div>
                                )}
                            </div>

                            {ticket.status !== 'Closed' && (
                                <form onSubmit={handleComment} className="mt-8">
                                    <div className="input-group">
                                        <textarea 
                                            placeholder="Write your reply here..." 
                                            value={comment} 
                                            onChange={(e) => setComment(e.target.value)}
                                            rows="4"
                                            className="resize-none"
                                        ></textarea>
                                    </div>
                                    <div className="flex justify-end">
                                        <button type="submit" className="btn btn-primary"><Send size={18} /> Send Reply</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-6">
                    <div className="card">
                        <h3 className="mb-5 text-lg font-semibold">Ticket Properties</h3>
                        <div className="flex flex-col gap-4">
                            <div>
                                <label className="text-xs font-bold text-text-muted block mb-1 uppercase">Customer</label>
                                <div className="flex items-center gap-2 text-text-main font-medium">
                                    <div className="bg-bg-light p-2 rounded-full text-primary"><User size={16} /></div>
                                    <div>{ticket.createdBy?.name}</div>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-text-muted block mb-1 uppercase">Assigned To</label>
                                <div className="text-text-main font-medium">{ticket.assignedTo?.name || 'Waiting for agent...'}</div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-text-muted block mb-1 uppercase">Priority</label>
                                <span className={`font-semibold ${ticket.priority === 'High' ? 'text-danger' : 'text-text-main'}`}>{ticket.priority}</span>
                            </div>
                            {ticket.resolutionMethod && ticket.status === 'Closed' && (
                                <div>
                                    <label className="text-xs font-bold text-text-muted block mb-1 uppercase">Resolved Via</label>
                                    <span className="badge badge-in-progress">{ticket.resolutionMethod}</span>
                                </div>
                            )}
                            <div>
                                <label className="text-xs font-bold text-text-muted block mb-1 uppercase">Created At</label>
                                <div className="flex items-center gap-1.5 text-sm text-text-main font-medium"><Clock size={16} /> {new Date(ticket.createdAt).toLocaleString()}</div>
                            </div>
                        </div>
                    </div>

                    {(user.role === 'support' || user.role === 'manager') && ticket.status !== 'Closed' && (
                        <div className="card bg-emerald-50 border-emerald-100">
                            <h3 className="mb-4 text-lg font-semibold text-text-main">Direct Actions</h3>
                            <div className="flex flex-col gap-3">
                                <button onClick={handleCall} className="btn bg-green-600 text-white hover:bg-green-700 justify-center text-sm font-bold shadow-md"><Phone size={16} /> Call Customer</button>
                                <div className="h-px bg-border-color my-1"></div>
                                <h4 className="text-xs font-bold text-text-muted uppercase mb-1">Status Management</h4>
                                <button onClick={() => updateStatus('In Progress')} className="btn bg-white border border-border-color text-text-main hover:bg-bg-light justify-center font-semibold text-sm">Mark In Progress</button>
                                <button onClick={() => updateStatus('Closed', 'Chat')} className="btn bg-indigo-600 text-white hover:bg-indigo-700 justify-center text-sm font-bold shadow-md"><MessageCircle size={16} /> Resolve via Chat</button>
                                <button onClick={() => updateStatus('Closed', 'Interface')} className="btn bg-primary text-white hover:bg-secondary justify-center text-sm font-bold shadow-md"><BadgeCheck size={18} /> Standard Resolve</button>
                            </div>
                        </div>
                    )}

                    {ticket.status === 'Closed' && (
                        <button 
                            onClick={handleDelete}
                            className="btn bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 justify-center font-bold"
                        >
                            <Trash2 size={18} /> Delete Ticket
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TicketDetails;
