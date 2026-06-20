import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for Leaflet marker icons in React
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom colored markers using inline SVG data URIs
function createSvgIcon(color, strokeColor = '#fff') {
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
        <path d="M14 0C6.27 0 0 6.27 0 14c0 10.5 14 26 14 26s14-15.5 14-26C28 6.27 21.73 0 14 0z"
              fill="${color}" stroke="${strokeColor}" stroke-width="1.5"/>
        <circle cx="14" cy="14" r="6" fill="${strokeColor}" opacity="0.9"/>
    </svg>`;
    return L.divIcon({
        html: svg,
        className: '',
        iconSize: [28, 40],
        iconAnchor: [14, 40],
        popupAnchor: [0, -40],
    });
}

const originIcon = createSvgIcon('#6366f1');
const pickupIcon = createSvgIcon('#10b981');
const dropoffIcon = createSvgIcon('#ef4444');

// Auto-fit map bounds to route
function FitBounds({ route }) {
    const map = useMap();
    const hasFitted = useRef(false);

    useEffect(() => {
        if (route && route.length > 1 && !hasFitted.current) {
            const bounds = L.latLngBounds(route);
            map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
            hasFitted.current = true;
        }
    }, [route, map]);

    return null;
}

function MapComponent({ route, stops, isDark = true }) {
    const center = route && route.length > 0 ? route[0] : [39.8283, -98.5795];

    const tileUrl = isDark
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    // Find first point (origin) from route
    const originPos = route && route.length > 0 ? route[0] : null;

    return (
        <MapContainer
            center={center}
            zoom={4}
            style={{ height: '100%', width: '100%', borderRadius: '16px' }}
            zoomControl={true}
        >
            <TileLayer
                url={tileUrl}
                attribution='&copy; <a href="https://www.openstreetmap.org">OSM</a> &copy; <a href="https://carto.com">CARTO</a>'
            />
            <FitBounds route={route} />

            {/* Route polyline with gradient-like dashed overlay */}
            {route && route.length > 0 && (
                <>
                    <Polyline
                        positions={route}
                        pathOptions={{
                            color: '#6366f1',
                            weight: 5,
                            opacity: 0.7,
                            lineCap: 'round',
                            lineJoin: 'round',
                        }}
                    />
                    <Polyline
                        positions={route}
                        pathOptions={{
                            color: '#a855f7',
                            weight: 3,
                            opacity: 0.5,
                            dashArray: '10, 15',
                            lineCap: 'round',
                        }}
                    />
                </>
            )}

            {/* Origin marker */}
            {originPos && (
                <Marker position={originPos} icon={originIcon}>
                    <Popup>
                        <strong style={{ color: '#6366f1' }}>📍 Origin</strong>
                        <br />Starting Point
                    </Popup>
                </Marker>
            )}

            {/* Stop markers */}
            {stops && stops.map((stop, idx) => {
                const icon = stop.type === 'pickup' ? pickupIcon : dropoffIcon;
                const emoji = stop.type === 'pickup' ? '📦' : '🏁';
                const colorHex = stop.type === 'pickup' ? '#10b981' : '#ef4444';
                return (
                    <Marker key={idx} position={[stop.lat, stop.lon]} icon={icon}>
                        <Popup>
                            <strong style={{ color: colorHex }}>{emoji} {stop.description}</strong>
                        </Popup>
                    </Marker>
                );
            })}
        </MapContainer>
    );
}

export default MapComponent;