import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Cloud, Sun, CloudRain, CloudSnow, Loader } from 'lucide-react';

const WeatherWidget = ({ destination }) => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchWeather = async () => {
            if (!destination) return;

            setLoading(true);
            setError(null);

            try {
                // 1. Geocoding
                const geoRes = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`);

                if (!geoRes.data.results || geoRes.data.results.length === 0) {
                    throw new Error('Location not found');
                }

                const { latitude, longitude, name } = geoRes.data.results[0];

                // 2. Weather
                const weatherRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`);

                setWeather({
                    temp: Math.round(weatherRes.data.current.temperature_2m),
                    code: weatherRes.data.current.weather_code,
                    min: Math.round(weatherRes.data.daily.temperature_2m_min[0]),
                    max: Math.round(weatherRes.data.daily.temperature_2m_max[0]),
                    city: name
                });
            } catch (err) {
                console.error(err);
                setError('Could not load weather');
            } finally {
                setLoading(false);
            }
        };

        fetchWeather();
    }, [destination]);

    const getWeatherIcon = (code) => {
        if (code <= 1) return <Sun size={32} className="text-yellow-400" />;
        if (code <= 3) return <Cloud size={32} className="text-gray-400" />;
        if (code <= 67) return <CloudRain size={32} className="text-blue-400" />;
        return <CloudSnow size={32} className="text-blue-200" />;
    };

    if (!destination) return null;

    if (loading) return (
        <div className="bg-white/80 backdrop-blur-md p-4 rounded-xl shadow-sm flex items-center justify-center h-24 animate-pulse">
            <Loader className="animate-spin text-olive" />
        </div>
    );

    if (error) return (
        <div className="bg-red-50 p-4 rounded-xl text-red-500 text-sm text-center">
            {error}
        </div>
    );

    return (
        <div className="bg-gradient-to-br from-sky-100 to-white p-4 rounded-2xl shadow-sm border border-sky-200">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-earth-600 font-medium text-sm">{weather.city}</h3>
                    <div className="text-3xl font-bold text-earth-800 mt-1">
                        {weather.temp}°
                    </div>
                    <div className="text-xs text-earth-500 mt-1">
                        H:{weather.max}° L:{weather.min}°
                    </div>
                </div>
                <div className="bg-white p-2 rounded-full shadow-sm">
                    {getWeatherIcon(weather.code)}
                </div>
            </div>
        </div>
    );
};

export default WeatherWidget;
