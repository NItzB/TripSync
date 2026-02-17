import { supabase } from './supabase';

const getKey = (table, tripId) => `tripsync_${table}_${tripId}`;
const getLocal = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
        return [];
    }
};
const setLocal = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Helper to trigger updates in useRealtimeData
const triggerUpdate = (table, tripId) => {
    const event = new CustomEvent('tripsync_data_update', {
        detail: { table, tripId }
    });
    window.dispatchEvent(event);
};

export const dataService = {
    // Generic Add
    async add(table, item, tripId) {
        try {
            // Try Supabase first
            const { data, error } = await supabase
                .from(table)
                .insert([item])
                .select()
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.warn(`[DataService] Supabase add failed for ${table}, falling back to local.`, error);

            // Fallback to LocalStorage
            const newItem = {
                ...item,
                id: `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                created_at: new Date().toISOString()
            };

            const key = getKey(table, tripId);
            const localData = getLocal(key);
            localData.push(newItem);
            setLocal(key, localData);

            triggerUpdate(table, tripId);

            return { data: newItem, error: null }; // Return mock success
        }
    },

    // Generic Update
    async update(table, id, updates, tripId) {
        try {
            const { data, error } = await supabase
                .from(table)
                .update(updates)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return { data, error: null };
        } catch (error) {
            console.warn(`[DataService] Supabase update failed for ${table}, falling back to local.`, error);

            const key = getKey(table, tripId);
            let localData = getLocal(key);
            localData = localData.map(item => item.id === id ? { ...item, ...updates } : item);
            setLocal(key, localData);

            triggerUpdate(table, tripId);

            return { data: { id, ...updates }, error: null };
        }
    },

    // Generic Delete
    async delete(table, id, tripId) {
        try {
            const { error } = await supabase
                .from(table)
                .delete()
                .eq('id', id);

            if (error) throw error;
            return { error: null };
        } catch (error) {
            console.warn(`[DataService] Supabase delete failed for ${table}, falling back to local.`, error);

            const key = getKey(table, tripId);
            let localData = getLocal(key);
            localData = localData.filter(item => item.id !== id);
            setLocal(key, localData);

            triggerUpdate(table, tripId);

            return { error: null };
        }
    }
};
