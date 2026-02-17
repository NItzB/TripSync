import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin } from 'lucide-react';

const LocationSearch = ({ onSelect, onChange, initialValue = '' }) => {
    const [query, setQuery] = useState(initialValue);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showResults, setShowResults] = useState(false);

    useEffect(() => {
        setQuery(initialValue);
    }, [initialValue]);

    useEffect(() => {
        const timer = setTimeout(async () => {
            if (!query || query.length < 3) {
                setResults([]);
                return;
            }

            setLoading(true);
            try {
                const res = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
                setResults(res.data.results || []);
                setShowResults(true);
            } catch (error) {
                console.error("Geocoding error:", error);
                setResults([]); // Safety
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [query]);

    const handleInputChange = (e) => {
        const val = e.target.value;
        setQuery(val);
        if (onChange) onChange(val);
    };

    const handleSelect = (location) => {
        setQuery(location.name);
        setShowResults(false);
        if (onSelect) {
            onSelect({
                name: location.name,
                lat: location.latitude,
                lon: location.longitude,
                country: location.country
            });
        }
    };

    return (
        <div className="relative">
            <div className="relative">
                <Search className="absolute left-3 top-3 text-earth-400" size={20} />
                <button
                    type="button"
                    onClick={() => {
                        if (navigator.geolocation) {
                            setLoading(true);
                            navigator.geolocation.getCurrentPosition(
                                async (position) => {
                                    const { latitude, longitude } = position.coords;
                                    try {
                                        // Reverse geocode to get a name
                                        const res = await axios.get(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&format=json`);
                                        const locConfig = res.data.results && res.data.results[0];
                                        const locationName = locConfig ? (locConfig.name || "Current Location") : "Current Location";

                                        // Update state and parent
                                        setQuery(locationName);
                                        if (onSelect) {
                                            onSelect({
                                                name: locationName,
                                                lat: latitude,
                                                lon: longitude,
                                                country: locConfig ? locConfig.country : ''
                                            });
                                        }
                                        setShowResults(false);
                                    } catch (error) {
                                        console.error("Reverse geocoding error:", error);
                                        // Fallback if reverse geocoding fails, still set coords
                                        setQuery("Current Location");
                                        if (onSelect) {
                                            onSelect({
                                                name: "Current Location",
                                                lat: latitude,
                                                lon: longitude,
                                                country: ''
                                            });
                                        }
                                    } finally {
                                        setLoading(false);
                                    }
                                },
                                (error) => {
                                    console.error("Geolocation error:", error);
                                    setLoading(false);
                                    alert("Could not get your location. Please check permissions.");
                                }
                            );
                        } else {
                            alert("Geolocation is not supported by this browser.");
                        }
                    }}
                    className="absolute right-3 top-3 text-olive hover:text-olive-dark transition-colors p-1"
                    title="Use Current Location"
                >
                    <MapPin size={20} />
                </button>
                <input
                    type="text"
                    value={query}
                    onChange={handleInputChange}
                    placeholder="Search location (e.g., Eiffel Tower)"
                    className="w-full pl-10 pr-10 p-3 rounded-xl border border-earth-200 focus:outline-none focus:border-olive transition-colors"
                />
                {loading && (
                    <div className="absolute right-10 top-3 text-olive text-xs font-bold animate-pulse">
                        Loading...
                    </div>
                )}
            </div>

            {showResults && results.length > 0 && (
                <div className="absolute z-[100] w-full mt-2 bg-white rounded-xl shadow-xl border border-earth-100 max-h-60 overflow-y-auto">
                    {results.map((result) => (
                        <button
                            key={result.id}
                            type="button"
                            onClick={() => handleSelect(result)}
                            className="w-full text-left p-3 hover:bg-earth-50 flex items-center gap-3 transition-colors border-b last:border-0 border-earth-100"
                        >
                            <div className="bg-earth-100 p-2 rounded-full text-earth-600">
                                <MapPin size={16} />
                            </div>
                            <div>
                                <div className="font-medium text-gray-800">{result.name}</div>
                                <div className="text-xs text-gray-500">
                                    {result.admin1 ? `${result.admin1}, ` : ''}{result.country}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LocationSearch;
