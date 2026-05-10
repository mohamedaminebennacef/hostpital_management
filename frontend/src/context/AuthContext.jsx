import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('access');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                // Can decode basic user info from simplejwt if configured
                setUser({ 
                    user_id: decoded.user_id, 
                    role: decoded.role, 
                    username: decoded.username 
                });
            } catch (err) {
                console.error('Invalid token', err);
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
            }
        }
        setLoading(false);
    }, []);

    const login = async (username, password, allowedRoles = null) => {
        try {
            const response = await api.post('token/', { identifier: username, password });
            const decoded = jwtDecode(response.data.access);

            if (Array.isArray(allowedRoles) && !allowedRoles.includes(decoded.role)) {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                setUser(null);
                return { success: false, error: 'wrong_portal' };
            }

            localStorage.setItem('access', response.data.access);
            localStorage.setItem('refresh', response.data.refresh);
            setUser({ 
                user_id: decoded.user_id,
                role: decoded.role,
                username: decoded.username 
            });
            return { success: true };
        } catch (error) {
            console.error('Login failed', error);
            return { success: false, error: 'invalid_credentials' };
        }
    };

    const logout = () => {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
