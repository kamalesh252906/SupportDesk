import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Bell } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="h-16 bg-white border-b border-border-color flex items-center justify-between px-8 z-50 sticky top-0 shadow-sm">
            <div className="flex items-center gap-2">
                <div className="bg-primary text-white p-2 rounded-lg font-bold shadow-sm">SD</div>
                <h2 className="text-xl font-bold text-text-main">Support Desk</h2>
            </div>

            <div className="flex items-center gap-6">
                <div className="relative cursor-pointer hover:bg-bg-light p-2 rounded-full transition-colors">
                    <Bell size={20} className="text-text-muted" />
                    <span className="absolute top-1 right-1 bg-red-500 h-2.5 w-2.5 rounded-full border-2 border-white"></span>
                </div>
                
                <div className="flex items-center gap-4 border-l border-border-color pl-6">
                    <div className="text-right">
                        <div className="text-sm font-bold text-text-main">{user?.name}</div>
                        <div className="text-xs font-semibold text-primary capitalize">{user?.role}</div>
                    </div>
                    <button onClick={logout} className="p-2.5 rounded-full bg-bg-light border border-border-color hover:bg-emerald-50 hover:text-red-600 transition-colors text-text-muted">
                        <LogOut size={18} className="text-danger" />
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
