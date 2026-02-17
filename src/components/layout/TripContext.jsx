import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from './AuthContext';

const TripContext = createContext({});

export const useTrip = () => useContext(TripContext);

export const TripProvider = ({ children }) => {
    const { user } = useAuth();
    const [trips, setTrips] = useState([]);
    const [currentTrip, setCurrentTrip] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch trips when user is logged in
    useEffect(() => {
        if (!user) {
            setTrips([]);
            setCurrentTrip(null);
            setLoading(false);
            return;
        }

        fetchTrips();
    }, [user]);

    // Fetch trips with fallback
    const fetchTrips = async () => {
        setLoading(true);
        let onlineTrips = [];
        let offlineTrips = [];

        // 1. Try fetching from Supabase
        try {
            const { data, error } = await supabase
                .from('trips')
                .select(`
                    *,
                    trip_members!inner (user_id)
                `)
                .eq('trip_members.user_id', user.id)
                .order('start_date', { ascending: true });

            if (!error && data) onlineTrips = data;
        } catch (err) {
            console.warn('Online fetch failed:', err);
        }

        // 2. Fetch from LocalStorage
        try {
            const local = JSON.parse(localStorage.getItem('tripsync_trips') || '[]');
            // Filter only if we care about user ID ownership for local items (optional, usually just show all for dev)
            offlineTrips = local;
        } catch (e) {
            console.error('Local trips parse error', e);
        }

        // 3. Merge (Simple merge: Online overrides local if same ID, otherwise combine)
        // For simple Dev Mode, just concatenating is fine as IDs will differ (UUID vs local-timestamp)
        const allTrips = [...onlineTrips, ...offlineTrips].sort((a, b) => new Date(a.start_date) - new Date(b.start_date));

        setTrips(allTrips);

        // Auto-select
        if (allTrips.length > 0 && !currentTrip) {
            setCurrentTrip(allTrips[0]);
        }

        setLoading(false);
    };

    const createTrip = async (tripData) => {
        const newTripData = {
            ...tripData,
            created_by: user.id
        };

        try {
            // 1. Try Supabase
            const { data: trip, error: tripError } = await supabase
                .from('trips')
                .insert([newTripData])
                .select()
                .single();

            if (tripError) throw tripError;

            // 2. Add Member (Admin)
            const { error: memberError } = await supabase
                .from('trip_members')
                .insert([{ trip_id: trip.id, user_id: user.id, role: 'admin' }]);

            if (memberError) throw memberError;

            await fetchTrips();
            setCurrentTrip(trip);
            return trip;

        } catch (error) {
            console.warn('Create Trip failed (Offline Fallback):', error);

            // Fallback: Save to LocalStorage
            const localTrip = {
                ...newTripData,
                id: `local-trip-${Date.now()}`,
                invite_code: `LOCAL-${Math.floor(Math.random() * 1000)}`,
                created_at: new Date().toISOString()
            };

            const existingLocal = JSON.parse(localStorage.getItem('tripsync_trips') || '[]');
            existingLocal.push(localTrip);
            localStorage.setItem('tripsync_trips', JSON.stringify(existingLocal));

            await fetchTrips(); // usage of await here just to ensure state update flow
            setCurrentTrip(localTrip);
            return localTrip;
        }
    };

    const joinTrip = async (inviteCode) => {
        // Implement similar fallback logic if needed, 
        // but for now, joining only works for online trips or manual local entry is easier.
        // We focus on Creation for Dev Mode.
        const { data: trip, error: findError } = await supabase
            .from('trips')
            .select('id')
            .eq('invite_code', inviteCode)
            .single();

        if (findError || !trip) throw new Error('Invalid invite code');

        // ... rest of online logic ...
        const { error: joinError } = await supabase
            .from('trip_members')
            .insert([{ trip_id: trip.id, user_id: user.id, role: 'member' }]);

        if (joinError) throw joinError;

        await fetchTrips();
        const { data: fullTrip } = await supabase.from('trips').select('*').eq('id', trip.id).single();
        setCurrentTrip(fullTrip);
        return fullTrip;
    };

    return (
        <TripContext.Provider value={{
            trips,
            currentTrip,
            setCurrentTrip,
            loading,
            createTrip,
            joinTrip,
            refreshTrips: fetchTrips
        }}>
            {children}
        </TripContext.Provider>
    );
};
