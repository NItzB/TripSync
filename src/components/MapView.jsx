import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in React Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const MapView = ({ items }) => {
    // Default to a central point if no items (e.g., Paris) or the first item's location
    // Since we don't have real lat/lon in itinerary items yet, we will mock them for this demo
    // or add geocoding to itinerary items later.
    // For now, let's assume items might have lat/lon or we default to a specific area.

    // Filter items to only those with valid lat/lon
    const mapItems = items.filter(item => item.lat && item.lon && !isNaN(item.lat) && !isNaN(item.lon));

    const center = mapItems.length > 0 ? [mapItems[0].lat, mapItems[0].lon] : [48.8566, 2.3522];

    return (
        <div className="h-full w-full rounded-2xl overflow-hidden shadow-inner border border-earth-200 relative z-0">
            <MapContainer
                center={center}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {mapItems.map((item) => (
                    <Marker key={item.id} position={[item.lat, item.lon]}>
                        <Popup>
                            <div className="text-center max-w-[200px]">
                                <span className="text-xl block mb-2">{item.icon}</span>
                                {item.image_url && (
                                    <div className="w-full h-24 mb-2 rounded-lg overflow-hidden bg-earth-100">
                                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <h3 className="font-bold text-gray-800">{item.title}</h3>
                                <p className="text-xs text-gray-500 mb-1">{item.time}</p>
                                {item.description && (
                                    <p className="text-xs text-earth-600 line-clamp-3">{item.description}</p>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default MapView;
