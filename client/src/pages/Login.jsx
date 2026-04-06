import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, UserPlus, LogIn, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'customer' });
    const { login, register } = useAuth();
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const res = isLogin 
            ? await login(formData.email, formData.password)
            : await register(formData.name, formData.email, formData.password, formData.role);
        
        if (!res.success) setError(res.message);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-bg-light p-4">
            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-border-color">
                
                <div className="text-center mb-8">
                    <div className="bg-primary text-white w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center font-bold text-xl shadow-md">SD</div>
                    <h2 className="text-2xl font-bold text-text-main">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                    <p className="text-text-muted mt-2">{isLogin ? 'Please log in to your account' : 'Join our support platform today'}</p>
                </div>

                {error && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 border border-red-200 text-sm font-medium flex gap-2 items-center">
                        <ShieldAlert size={16} /> {error}
                    </motion.div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {!isLogin && (
                        <div className="flex flex-col gap-1.5 text-text-main">
                            <label className="text-sm font-semibold text-text-muted">Full Name</label>
                            <div className="relative">
                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted opacity-70"><UserPlus size={18} /></span>
                                <input type="text" placeholder="John Doe" required onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-white border border-border-color rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                            </div>
                        </div>
                    )}
                    <div className="flex flex-col gap-1.5 text-text-main">
                        <label className="text-sm font-semibold text-text-muted">Email Address</label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted opacity-70"><Mail size={18} /></span>
                            <input type="email" placeholder="email@example.com" required onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-white border border-border-color rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                        </div>
                    </div>
                    <div className="flex flex-col gap-1.5 text-text-main">
                        <label className="text-sm font-semibold text-text-muted">Password</label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted opacity-70"><Lock size={18} /></span>
                            <input type="password" placeholder="••••••••" required onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-white border border-border-color rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                        </div>
                    </div>
                    {!isLogin && (
                        <div className="flex flex-col gap-1.5 text-text-main">
                            <label className="text-sm font-semibold text-text-muted">Join As</label>
                            <select onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full p-3 bg-white border border-border-color rounded-lg outline-none focus:border-primary">
                                <option value="customer">Customer</option>
                                <option value="support">Support Agent</option>
                                <option value="manager">Support Manager</option>
                            </select>
                        </div>
                    )}
                    
                    <button type="submit" className="btn btn-primary w-full justify-center mt-4">
                        {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
                        {isLogin ? 'Login' : 'Sign Up'}
                    </button>
                </form>

                <div className="mt-8 text-center border-t border-border-color pt-6">
                    <p className="text-sm font-medium text-text-muted">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                        <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="bg-transparent border-none text-primary font-bold ml-2 cursor-pointer hover:underline transition-all">
                            {isLogin ? 'Sign Up' : 'Login'}
                        </button>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
