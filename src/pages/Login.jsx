import React, { useState } from 'react';
import { useAuth } from '../components/layout/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState(null);
    const { signIn, signUp } = useAuth();
    const navigate = useNavigate();

    const handleAuth = async (e) => {
        e.preventDefault();
        setError(null);
        let result;
        if (isSignUp) {
            result = await signUp(email, password);
        } else {
            result = await signIn(email, password);
        }

        if (result.error) {
            setError(result.error.message);
        } else {
            navigate('/');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-6">
            <h1 className="text-3xl font-bold text-olive-dark mb-2">TripSync</h1>
            <p className="text-earth-600 mb-8">Plan your next adventure together.</p>

            <form onSubmit={handleAuth} className="w-full max-w-sm space-y-4">
                {error && <div className="bg-red-100 text-red-600 p-3 rounded-xl text-sm">{error}</div>}

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-3 rounded-xl border border-earth-300 focus:outline-none focus:border-olive bg-white"
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full p-3 rounded-xl border border-earth-300 focus:outline-none focus:border-olive bg-white"
                    required
                />

                <button type="submit" className="w-full btn-primary">
                    {isSignUp ? 'Sign Up' : 'Sign In'}
                </button>
            </form>

            <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="mt-4 text-olive hover:underline text-sm"
            >
                {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
            </button>
        </div>
    );
};

export default Login;
