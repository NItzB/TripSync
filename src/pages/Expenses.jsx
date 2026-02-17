import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTrip } from '../components/layout/TripContext';
import { useAuth } from '../components/layout/AuthContext';
import { supabase } from '../lib/supabase';
import { Plus, X, Wallet, Tag } from 'lucide-react';

import { dataService } from '../lib/dataService';
import { useRealtimeData } from '../hooks/useRealtimeData';

const Expenses = () => {
    const { currentTrip } = useTrip();
    const { user } = useAuth();
    const [showModal, setShowModal] = useState(false);
    const [newExpense, setNewExpense] = useState({ title: '', amount: '', category: 'Food' });

    const { data: expenses, loading } = useRealtimeData('expenses', currentTrip?.id, { column: 'created_at', ascending: false });



    // ...

    const handleAddExpense = async (e) => {
        e.preventDefault();
        if (!currentTrip) return;

        const { error } = await dataService.add('expenses', {
            ...newExpense,
            amount: parseFloat(newExpense.amount),
            trip_id: currentTrip.id,
            payer_id: user.id
        }, currentTrip.id);

        if (!error) {
            setShowModal(false);
            setNewExpense({ title: '', amount: '', category: 'Food' });
        } else {
            alert(error.message);
        }
    };

    const totalSpent = expenses.reduce((sum, item) => sum + (item.amount || 0), 0);

    if (!currentTrip) return (
        <div className="p-6 text-center text-earth-600">Please select a trip first.</div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="p-6 pb-24"
        >
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-olive-dark">Expenses</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="w-10 h-10 bg-olive text-white rounded-full flex items-center justify-center shadow-soft active:scale-95 transition-transform"
                >
                    <Plus size={24} />
                </button>
            </div>

            <div className="card bg-sand text-white mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Wallet size={100} />
                </div>
                <span className="text-sm opacity-90 font-medium relative z-10">Total Spent</span>
                <h2 className="text-4xl font-bold mt-1 relative z-10">${totalSpent.toFixed(2)}</h2>
            </div>

            {loading ? (
                <div className="space-y-4 animate-pulse">
                    {[1, 2, 3].map(i => <div key={i} className="h-16 bg-earth-100 rounded-2xl" />)}
                </div>
            ) : expenses.length === 0 ? (
                <div className="text-center py-10 text-earth-500">No expenses logged yet.</div>
            ) : (
                <div className="space-y-3">
                    {expenses.map((item) => (
                        <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm flex justify-between items-center border border-earth-100">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs ${item.category === 'Food' ? 'bg-olive' :
                                    item.category === 'Transport' ? 'bg-sky' : 'bg-sand'
                                    }`}>
                                    {item.category[0]}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800">{item.title}</p>
                                    <p className="text-xs text-earth-500">{item.category}</p>
                                </div>
                            </div>
                            <span className="font-bold text-olive-dark">${item.amount}</span>
                        </div>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg">Log Expense</h3>
                                <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
                            </div>
                            <form onSubmit={handleAddExpense} className="space-y-4">
                                <input
                                    placeholder="Description"
                                    value={newExpense.title}
                                    onChange={e => setNewExpense({ ...newExpense, title: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-earth-200 focus:outline-none focus:border-olive"
                                    required
                                    autoFocus
                                />
                                <div className="relative">
                                    <span className="absolute left-4 top-3.5 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        step="0.01"
                                        value={newExpense.amount}
                                        onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })}
                                        className="w-full p-3 pl-8 rounded-xl border border-earth-200 focus:outline-none focus:border-olive"
                                        required
                                    />
                                </div>
                                <div className="flex gap-2 overflow-x-auto pb-2">
                                    {['Food', 'Transport', 'Stay', 'Activity', 'Other'].map(cat => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setNewExpense({ ...newExpense, category: cat })}
                                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${newExpense.category === cat ? 'bg-olive text-white' : 'bg-earth-100 text-earth-600 hover:bg-earth-200'}`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                                <button type="submit" className="w-full btn-primary py-3">Save Expense</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Expenses;
