import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, PlusCircle, List, Users, BarChart } from 'lucide-react';

const Sidebar = () => {
    const { user } = useAuth();

    const menuItems = {
        customer: [
            { label: 'Dashboard', path: '/customer/dashboard', icon: <LayoutDashboard size={20} /> },
            { label: 'New Ticket', path: '/customer/create-ticket', icon: <PlusCircle size={20} /> },
            { label: 'My Tickets', path: '/customer/my-tickets', icon: <List size={20} /> },
        ],
        support: [
            { label: 'Dashboard', path: '/support/dashboard', icon: <LayoutDashboard size={20} /> },
        ],
        manager: [
            { label: 'Dashboard', path: '/manager/dashboard', icon: <LayoutDashboard size={20} /> },
        ]
    };

    return (
        <aside className="w-64 bg-white border-r border-border-color p-6 flex flex-col gap-2 shadow-sm z-40">
            <div className="px-2 pb-2 text-xs font-bold text-text-muted uppercase tracking-wider">Main Menu</div>
            {menuItems[user?.role]?.map((item) => (
                <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => 
                        `flex items-center gap-3 px-4 py-3 rounded-lg no-underline transition-all duration-200 ${
                            isActive 
                            ? 'text-primary bg-emerald-50 font-bold border border-emerald-100 shadow-sm' 
                            : 'text-text-muted hover:bg-bg-light hover:text-text-main font-medium'
                        }`
                    }
                >
                    {item.icon}
                    <span>{item.label}</span>
                </NavLink>
            ))}
        </aside>
    );
};

export default Sidebar;
