import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const storedData = localStorage.getItem('user');
        if (storedData) {
            const parsed = JSON.parse(storedData);
            setUser(parsed.user);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const { data } = await axios.post('/api/auth/login', { email, password });
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data.user);
            
            // Redirect based on role
            if (data.user.role === 'support') navigate('/support/dashboard');
            else if (data.user.role === 'manager') navigate('/manager/dashboard');
            else navigate('/login');

            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const register = async (name, email, password, role) => {
        try {
            const { data } = await axios.post('/api/auth/register', { name, email, password, role });
            localStorage.setItem('user', JSON.stringify(data));
            setUser(data.user);
            
            if (data.user.role === 'support') navigate('/support/dashboard');
            else if (data.user.role === 'manager') navigate('/manager/dashboard');
            else navigate('/login');

            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Registration failed' };
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
        navigate('/login');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
