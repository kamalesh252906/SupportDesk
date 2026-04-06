import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Send, AlertCircle } from 'lucide-react';

const CreateTicket = () => {
    const [formData, setFormData] = useState({
        subject: '',
        description: '',
        category: 'Technical',
        priority: 'Medium'
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/tickets', formData);
            navigate('/customer/my-tickets');
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Failed to create ticket');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto pb-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-text-main">Create New Ticket</h1>
                <p className="text-text-muted mt-1">Fill in the details below and we'll get back to you shortly.</p>
            </div>

            <form onSubmit={handleSubmit} className="card p-8">
                <div className="input-group">
                    <label>Subject</label>
                    <input 
                        type="text" 
                        placeholder="Brief summary of the issue" 
                        required 
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="input-group">
                        <label>Category</label>
                        <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                            <option value="Technical">Technical Issue</option>
                            <option value="Billing">Billing & Account</option>
                            <option value="Feature">Feature Request</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div className="input-group">
                        <label>Priority</label>
                        <select value={formData.priority} onChange={(e) => setFormData({...formData, priority: e.target.value})}>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>
                </div>

                <div className="input-group">
                    <label>Description</label>
                    <textarea 
                        rows="6" 
                        placeholder="Describe your issue in detail..." 
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="resize-none"
                    ></textarea>
                </div>

                <div className="flex items-center gap-4 bg-emerald-50 border border-emerald-100 p-4 rounded-lg mb-6">
                    <AlertCircle size={20} className="text-primary" />
                    <p className="text-sm text-text-muted font-medium">Our average response time for <span className="font-bold text-text-main">{formData.priority}</span> priority tickets is 24 hours.</p>
                </div>

                <div className="flex gap-4 justify-end mt-4 text-text-main">
                    <button type="button" className="btn bg-white border border-border-color hover:bg-bg-light" onClick={() => navigate(-1)}>Cancel</button>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        <Send size={18} /> {loading ? 'Creating...' : 'Submit Ticket'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateTicket;
