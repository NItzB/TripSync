import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export const useRealtimeData = (tableName, tripId, orderBy = { column: 'created_at', ascending: true }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Cache key for localStorage
    const cacheKey = `tripsync_${tableName}_${tripId}`;

    useEffect(() => {
        if (!tripId) {
            setData([]);
            setLoading(false);
            return;
        }

        // 1. Load from Cache (Offline Support)
        const loadFromCache = () => {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                try {
                    setData(JSON.parse(cached));
                    setLoading(false);
                } catch (e) {
                    console.error('Cache parse error', e);
                }
            }
        };

        loadFromCache();

        // Listen for local updates (Fallback mode)
        const handleLocalUpdate = (e) => {
            if (e.detail.table === tableName && e.detail.tripId === tripId) {
                loadFromCache();
            }
        };
        window.addEventListener('tripsync_data_update', handleLocalUpdate);

        let isMounted = true;

        // 2. Fetch Fresh Data
        const fetchData = async () => {
            try {
                const { data: fetchedData, error: fetchError } = await supabase
                    .from(tableName)
                    .select('*')
                    .eq('trip_id', tripId)
                    .order(orderBy.column, { ascending: orderBy.ascending });

                if (fetchError) throw fetchError;

                if (isMounted) {
                    setData(fetchedData);
                    localStorage.setItem(cacheKey, JSON.stringify(fetchedData));
                }
            } catch (err) {
                console.warn(`[useRealtimeData] Fetch failed for ${tableName}, using cache.`, err);
                if (isMounted) setError(err.message);
                // We keep the cached data if fetch fails
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchData();

        // 3. Subscribe to Realtime Changes
        const channel = supabase
            .channel(`${tableName}_changes_${tripId}`)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: tableName,
                filter: `trip_id=eq.${tripId}`
            }, (payload) => {
                if (!isMounted) return;

                setData(prev => {
                    let newData = [...prev];

                    if (payload.eventType === 'INSERT') {
                        newData.push(payload.new);
                    } else if (payload.eventType === 'DELETE') {
                        newData = newData.filter(item => item.id !== payload.old.id);
                    } else if (payload.eventType === 'UPDATE') {
                        newData = newData.map(item => item.id === payload.new.id ? payload.new : item);
                    }

                    // Re-sort locally to maintain order
                    // Note: This is a simple client-side sort. 
                    // Complex sorts might need more logic or just rely on the next fetch.
                    newData.sort((a, b) => {
                        const valA = a[orderBy.column];
                        const valB = b[orderBy.column];
                        if (valA < valB) return orderBy.ascending ? -1 : 1;
                        if (valA > valB) return orderBy.ascending ? 1 : -1;
                        return 0;
                    });

                    // Update Cache
                    localStorage.setItem(cacheKey, JSON.stringify(newData));
                    return newData;
                });
            })
            .subscribe();

        return () => {
            isMounted = false;
            supabase.removeChannel(channel);
            window.removeEventListener('tripsync_data_update', handleLocalUpdate);
        };
    }, [tableName, tripId, orderBy.column, orderBy.ascending]);

    // Helper functions for mutations that also update cache optimistically? 
    // For now, reliance on Realtime subscription to reflect changes is safer/simpler for this scope,
    // but we can expose Supabase helper methods if needed. 
    // The current pages use direct supabase calls, which triggers the subscription.

    return { data, loading, error };
};
