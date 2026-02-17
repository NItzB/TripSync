import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../components/layout/AuthContext';
import { useTrip } from '../components/layout/TripContext';
import { Plus, LogIn, X, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import WeatherWidget from '../components/WeatherWidget';

const Home = () => {
    const { user } = useAuth();
    const { trips, currentTrip, setCurrentTrip, createTrip, joinTrip, loading } = useTrip();

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', start_date: '', end_date: '' });
    const [inviteCode, setInviteCode] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleCreate = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setError(null);
        try {
            await createTrip(formData);
            setShowCreateModal(false);
            setFormData({ name: '', start_date: '', end_date: '' });
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleJoin = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        setError(null);
        try {
            await joinTrip(inviteCode);
            setShowJoinModal(false);
            setInviteCode('');
        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-6 space-y-6 pb-24"
        >
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-olive-dark">TripSync</h1>
                    <p className="text-earth-600 font-medium">Ready for your next adventure?</p>
                </div>
                <div className="w-10 h-10 bg-sky-light rounded-full flex items-center justify-center text-sky-dark font-bold border-2 border-white shadow-sm">
                    {user?.email?.[0].toUpperCase()}
                </div>
            </header>



            {/* Active Trip Card */}
            {loading ? (
                <div className="h-48 bg-earth-100 rounded-3xl animate-pulse" />
            ) : currentTrip ? (
                <div className="space-y-4">
                    <div className="bg-olive rounded-3xl p-6 text-white shadow-soft relative overflow-hidden transition-all active:scale-[0.98]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-10 -translate-y-10 blur-xl" />
                        <div className="relative z-10">
                            <div className="flex justify-between items-start">
                                <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm border border-white/10">Current Trip</span>
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(currentTrip.invite_code);
                                        alert('Invite code copied: ' + currentTrip.invite_code);
                                    }}
                                    className="text-xs opacity-70 hover:opacity-100 underline decoration-dotted"
                                >
                                    Code: {currentTrip.invite_code}
                                </button>
                            </div>

                            <h2 className="text-2xl font-bold mt-3 mb-1">{currentTrip.name}</h2>

                            {(currentTrip.start_date || currentTrip.end_date) && (
                                <div className="flex items-center gap-2 opacity-90 text-sm">
                                    <CalendarIcon size={14} />
                                    <span>
                                        {currentTrip.start_date ? format(new Date(currentTrip.start_date), 'MMM d') : '?'}
                                        {' - '}
                                        {currentTrip.end_date ? format(new Date(currentTrip.end_date), 'MMM d, yyyy') : '?'}
                                    </span>
                                </div>
                            )}

                            <div className="mt-5">
                                <label className="text-xs opacity-70 mb-1 block">Your Trips</label>
                                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                    {trips.map(t => (
                                        <button
                                            key={t.id}
                                            onClick={() => setCurrentTrip(t)}
                                            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${currentTrip.id === t.id
                                                ? 'bg-white text-olive-dark shadow-sm'
                                                : 'bg-olive-dark/30 text-white hover:bg-olive-dark/50'
                                                }`}
                                        >
                                            {t.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Weather Widget */}
                    <WeatherWidget destination={currentTrip.name} />
                </div>
            ) : (
                <div className="bg-earth-200 rounded-3xl p-8 text-center text-earth-600 border-2 border-dashed border-earth-300">
                    <p className="font-medium">No trips found.</p>
                    <p className="text-sm">Create or join one to get started!</p>
                </div>
            )}

            {/* Actions */}
            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="card flex flex-col items-center justify-center py-6 gap-2 hover:bg-olive-light/10 border-olive/20 transition-all active:scale-95"
                >
                    <div className="w-10 h-10 bg-olive-light/20 rounded-full flex items-center justify-center text-olive-dark">
                        <Plus size={24} />
                    </div>
                    <span className="font-bold text-olive-dark">New Trip</span>
                </button>

                <button
                    onClick={() => setShowJoinModal(true)}
                    className="card flex flex-col items-center justify-center py-6 gap-2 hover:bg-sky-light/10 border-sky/20 transition-all active:scale-95"
                >
                    <div className="w-10 h-10 bg-sky-light/20 rounded-full flex items-center justify-center text-sky-dark">
                        <LogIn size={20} />
                    </div>
                    <span className="font-bold text-sky-dark">Join Trip</span>
                </button>
            </div>

            {/* Modals */}
            <AnimatePresence>
                {(showCreateModal || showJoinModal) && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                        onClick={() => {
                            setShowCreateModal(false);
                            setShowJoinModal(false);
                            setError(null);
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="bg-white rounded-3xl p-6 w-full max-w-[400px] shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-gray-800">
                                    {showCreateModal ? 'Plan New Trip' : 'Join Existing Trip'}
                                </h3>
                                <button
                                    onClick={() => {
                                        setShowCreateModal(false);
                                        setShowJoinModal(false);
                                        setError(null);
                                    }}
                                    className="p-1 rounded-full hover:bg-gray-100"
                                >
                                    <X size={20} className="text-gray-500" />
                                </button>
                            </div>

                            {error && (
                                <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm mb-4">
                                    {error}
                                </div>
                            )}

                            {showCreateModal ? (
                                <form onSubmit={handleCreate} className="space-y-4">
                                    <input
                                        placeholder="Trip Name (e.g., Tokyo 2026)"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full p-3 rounded-xl border border-earth-200 focus:outline-none focus:border-olive bg-earth-50"
                                        required
                                        autoFocus
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-gray-500 ml-1 mb-1 block">Start Date</label>
                                            <input
                                                type="date"
                                                value={formData.start_date}
                                                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                                                className="w-full p-3 rounded-xl border border-earth-200 focus:outline-none focus:border-olive bg-earth-50 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500 ml-1 mb-1 block">End Date</label>
                                            <input
                                                type="date"
                                                value={formData.end_date}
                                                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                                                className="w-full p-3 rounded-xl border border-earth-200 focus:outline-none focus:border-olive bg-earth-50 text-sm"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={actionLoading}
                                        className="w-full btn-primary py-3 flex items-center justify-center gap-2"
                                    >
                                        {actionLoading && <Loader2 size={18} className="animate-spin" />}
                                        Create Trip
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleJoin} className="space-y-4">
                                    <input
                                        placeholder="Enter Invite Code"
                                        value={inviteCode}
                                        onChange={e => setInviteCode(e.target.value)}
                                        className="w-full p-3 rounded-xl border border-earth-200 focus:outline-none focus:border-sky bg-earth-50 font-mono text-center tracking-widest uppercase"
                                        required
                                        autoFocus
                                    />
                                    <button
                                        type="submit"
                                        disabled={actionLoading}
                                        className="w-full bg-sky text-white px-4 py-3 rounded-xl font-medium transition-all hover:bg-sky-dark active:scale-95 shadow-soft flex items-center justify-center gap-2"
                                    >
                                        {actionLoading && <Loader2 size={18} className="animate-spin" />}
                                        Join Trip
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Home;
