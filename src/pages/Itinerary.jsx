import React, { useState, useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';
import { useTrip } from '../components/layout/TripContext';
import { supabase } from '../lib/supabase';
import { Plus, X, MapPin, Clock, Map as MapIcon, List } from 'lucide-react';
import { format } from 'date-fns';
import { dataService } from '../lib/dataService';
import { useRealtimeData } from '../hooks/useRealtimeData';
import MapView from '../components/MapView';
import LocationSearch from '../components/LocationSearch';

const Itinerary = () => {
    const { currentTrip } = useTrip();
    const [showModal, setShowModal] = useState(false);
    const [newItem, setNewItem] = useState({ title: '', day_date: '', time: '', icon: '📍', lat: null, lon: null, description: '', image_url: '' });
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

    // Use the hook for data - primary sort by date
    const { data: rawItems, loading } = useRealtimeData('itinerary_items', currentTrip?.id, { column: 'day_date', ascending: true });

    // Client-side secondary sort by time (since hook only does single column)
    const items = [...(rawItems || [])].sort((a, b) => {
        if (!a.day_date || !a.time || !b.day_date || !b.time) return 0;
        const dateA = new Date(a.day_date + 'T' + a.time);
        const dateB = new Date(b.day_date + 'T' + b.time);
        if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) return 0;
        return dateA - dateB;
    });

    const handleAddItem = async (e) => {
        e.preventDefault();
        if (!currentTrip) return;

        try {
            console.log('Adding item:', newItem); // Debug log
            const { error } = await dataService.add('itinerary_items', {
                ...newItem,
                trip_id: currentTrip.id
            }, currentTrip.id);

            if (!error) {
                setShowModal(false);
                setNewItem({ title: '', day_date: '', time: '', icon: '📍', lat: null, lon: null, description: '', image_url: '' });
            } else {
                console.error('DataService Error:', error);
                alert(error.message);
            }
        } catch (err) {
            console.error("Failed to add activity (Critical):", err);
            alert("Failed to add activity. Please try again.");
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="p-6 pb-24 h-[calc(100vh-80px)]" // Fixed height for map
        >
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-olive-dark">Itinerary</h1>
                <div className="flex gap-2">
                    <div className="flex bg-earth-100 p-1 rounded-full">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-full transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-olive-dark' : 'text-earth-500'}`}
                        >
                            <List size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode('map')}
                            className={`p-2 rounded-full transition-all ${viewMode === 'map' ? 'bg-white shadow-sm text-olive-dark' : 'text-earth-500'}`}
                        >
                            <MapIcon size={20} />
                        </button>
                    </div>
                    <button
                        onClick={() => setShowModal(true)}
                        className="w-10 h-10 bg-olive text-white rounded-full flex items-center justify-center shadow-soft active:scale-95 transition-transform"
                    >
                        <Plus size={24} />
                    </button>
                </div>
            </div>

            <div className="h-full pb-20 overflow-y-auto overflow-x-hidden">
                {loading ? (
                    <div className="space-y-4 animate-pulse">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-earth-100 rounded-2xl" />
                        ))}
                    </div>
                ) : viewMode === 'map' ? (
                    <div className="h-[500px]">
                        <MapView items={items} />
                    </div>
                ) : items.length === 0 ? (
                    <div className="text-center py-10 text-earth-500 bg-earth-50 rounded-3xl border border-dashed border-earth-300">
                        <p>No activities yet.</p>
                        <p className="text-sm">Tap + to add one!</p>
                    </div>
                ) : (
                    <div className="space-y-8 relative pl-4 border-l-2 border-earth-300">
                        {items.map((item) => {
                            let formattedTime = '--:--';
                            let formattedDate = '---';
                            try {
                                if (item.time) {
                                    formattedTime = format(new Date(`2000-01-01T${item.time}`), 'h:mm a');
                                }
                                if (item.day_date) {
                                    formattedDate = format(new Date(item.day_date), 'MMM d');
                                }
                            } catch (e) {
                                console.warn('Invalid date/time for item:', item, e);
                            }

                            return (
                                <div key={item.id} className="relative pl-6 group">
                                    <div className="absolute -left-[21px] top-0 w-10 h-10 bg-earth-100 border-4 border-earth-50 rounded-full flex items-center justify-center text-lg shadow-sm group-hover:scale-110 transition-transform">
                                        {item.icon}
                                    </div>
                                    <div className="card hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <span className="text-xs font-bold text-earth-500 mb-1 flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {formattedTime}
                                                    <span className="text-earth-300">|</span>
                                                    {formattedDate}
                                                </span>
                                                <h3 className="font-bold text-gray-800">{item.title}</h3>
                                                {item.description && (
                                                    <p className="text-sm text-gray-500 mt-1">{item.description}</p>
                                                )}
                                            </div>
                                            {item.image_url && (
                                                <div className="w-16 h-16 rounded-xl overflow-hidden bg-earth-100 flex-shrink-0 ml-2">
                                                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Add Item Modal */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl overflow-y-auto max-h-[90vh]"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-lg">Add Activity</h3>
                                <button onClick={() => setShowModal(false)}><X size={24} className="text-gray-400" /></button>
                            </div>
                            <form onSubmit={handleAddItem} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Activity / Location</label>
                                    <LocationSearch
                                        onSelect={(loc) => setNewItem({
                                            ...newItem,
                                            title: loc.name,
                                            lat: loc.lat,
                                            lon: loc.lon
                                        })}
                                        onChange={(val) => setNewItem({ ...newItem, title: val })}
                                        initialValue={newItem.title}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <input
                                        type="date"
                                        value={newItem.day_date}
                                        onChange={e => setNewItem({ ...newItem, day_date: e.target.value })}
                                        className="w-full p-3 rounded-xl border border-earth-200"
                                        required
                                    />
                                    <input
                                        type="time"
                                        value={newItem.time}
                                        onChange={e => setNewItem({ ...newItem, time: e.target.value })}
                                        className="w-full p-3 rounded-xl border border-earth-200"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                                    <textarea
                                        value={newItem.description}
                                        onChange={e => setNewItem({ ...newItem, description: e.target.value })}
                                        className="w-full p-3 rounded-xl border border-earth-200 h-20 resize-none"
                                        placeholder="Notes, reservation details..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Photo URL (Optional)</label>
                                    <input
                                        type="url"
                                        value={newItem.image_url}
                                        onChange={e => setNewItem({ ...newItem, image_url: e.target.value })}
                                        className="w-full p-3 rounded-xl border border-earth-200"
                                        placeholder="https://example.com/photo.jpg"
                                    />
                                </div>

                                <div className="flex gap-2 overflow-x-auto pb-2">
                                    {['📍', '✈️', '🏨', '🍽️', '📸', '🚌', '🎟️'].map(emoji => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            onClick={() => setNewItem({ ...newItem, icon: emoji })}
                                            className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center text-xl transition-colors ${newItem.icon === emoji ? 'bg-olive text-white' : 'bg-earth-100 hover:bg-earth-200'}`}
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                                <button type="submit" className="w-full btn-primary py-3">Add to Itinerary</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Itinerary;
