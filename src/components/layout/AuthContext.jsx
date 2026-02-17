import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    // DEV MODE: Always logged in as a mock user
    const [user] = useState({
        id: 'dev-user-id-' + Math.floor(Math.random() * 1000), // Random ID to simulate new user each reload, or fixed: 'dev-user-123'
        email: 'dev@tripsync.app',
        user_metadata: { full_name: 'Dev Traveler' }
    });
    const loading = false;

    // Mock functions
    const signIn = async () => ({ error: null });
    const signUp = async () => ({ error: null });
    const signOut = async () => ({ error: null });

    return (
        <AuthContext.Provider value={{ user, signIn, signUp, signOut, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
