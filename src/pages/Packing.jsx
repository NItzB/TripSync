import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTrip } from '../components/layout/TripContext';
import { supabase } from '../lib/supabase';
import { Plus, X, Check, Backpack } from 'lucide-react';

import { dataService } from '../lib/dataService';
import { useRealtimeData } from '../hooks/useRealtimeData';

const Packing = () => {
    const { currentTrip } = useTrip();
    const [showModal, setShowModal] = useState(false);
    const [newItem, setNewItem] = useState({ item_name: '', category: 'General' });

    const { data: items, loading } = useRealtimeData('packing_items', currentTrip?.id, { column: 'created_at', ascending: true });



    // ...

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!currentTrip) return;

        const { error } = await dataService.add('packing_items', {
            ...newItem,
            trip_id: currentTrip.id
        }, currentTrip.id);

        if (!error) {
            setShowModal(false);
            setNewItem({ item_name: '', category: 'General' });
        } else {
            alert(error.message);
        }
    };

    const toggleCheck = async (id, currentStatus) => {
        await dataService.update(
            'packing_items',
            id,
            { is_checked: !currentStatus },
            currentTrip.id
        );
    };

    const groupedItems = items.reduce((acc, item) => {
        if (!acc[item.category]) acc[item.category] = [];
        acc[item.category].push(item);
        return acc;
    }, {});

    if (!currentTrip) return (
        <div className="p-6 text-center text-earth-600">Please select a trip first.</div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 pb-24"
        >
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-olive-dark">Packing List</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="w-10 h-10 bg-olive text-white rounded-full flex items-center justify-center shadow-soft active:scale-95 transition-transform"
                >
                    <Plus size={24} />
                </button>
            </div>

            {loading ? (
                <div className="space-y-6 animate-pulse">
                    <div className="h-32 bg-earth-100 rounded-2xl" />
                    <div className="h-32 bg-earth-100 rounded-2xl" />
                </div>
            ) : Object.keys(groupedItems).length === 0 ? (
                <div className="text-center py-10 text-earth-500 bg-earth-50 rounded-3xl border border-dashed border-earth-300">
                    <Backpack size={48} className="mx-auto mb-2 opacity-50" />
                    <p>List is empty.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Object.entries(groupedItems).map(([category, items]) => (
                        <div key={category}>
                            <h3 className="font-bold text-earth-600 mb-2 uppercase text-xs tracking-wider flex items-center gap-2">
                                {category}
                                <span className="bg-earth-200 text-earth-700 px-2 py-0.5 rounded-full text-[10px]">
                                    {items.filter(i => i.is_checked).length}/{items.length}
                                </span>
                            </h3>
                            <div className="bg-white rounded-2xl shadow-soft overflow-hidden">
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        onClick={() => toggleCheck(item.id, item.is_checked)}
                                        className="p-4 border-b border-earth-100 last:border-0 flex items-center gap-3 cursor-pointer hover:bg-earth-50 transition-colors"
                                    >
                                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${item.is_checked ? 'bg-olive border-olive' : 'border-earth-300 bg-white'}`}>
                                            {item.is_checked && <Check size={14} className="text-white" />}
                                        </div>
                                        <span className={`font-medium transition-all ${item.is_checked ? 'text-earth-400 line-through' : 'text-gray-700'}`}>
                                            {item.item_name}
                                        </span>
                                    </div>
                                ))}
                            </div>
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
                                <h3 className="font-bold text-lg">Add Item</h3>
                                <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
                            </div>
                            <form onSubmit={handleAddItem} className="space-y-4">
                                <input
                                    placeholder="Item Name"
                                    value={newItem.item_name}
                                    onChange={e => setNewItem({ ...newItem, item_name: e.target.value })}
                                    className="w-full p-3 rounded-xl border border-earth-200 focus:outline-none focus:border-olive"
                                    required
                                    autoFocus
                                />
                                <div className="flex gap-2 overflow-x-auto pb-2">
                                    {['General', 'Clothing', 'Toiletries', 'Tech', 'Docs'].map(cat => (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => setNewItem({ ...newItem, category: cat })}
                                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${newItem.category === cat ? 'bg-olive text-white' : 'bg-earth-100 text-earth-600 hover:bg-earth-200'}`}
                                        >
                                            {cat}
                                        </button>
                                    ))}
                                </div>
                                <button type="submit" className="w-full btn-primary py-3">Add to List</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Packing;
