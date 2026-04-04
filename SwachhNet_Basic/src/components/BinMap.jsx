import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet icon not loading properly in React components
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const defaultCenter = [13.0827, 80.2707]; // Chennai
const mapContainerStyle = { width: '100%', height: '500px', borderRadius: '12px', zIndex: 1 };

export default function BinMap({ bins = [], routeType = 'none' }) {
  
  // Custom marker function using L.divIcon to render HTML styled with colors
  const getCustomMarker = (fillLevel) => {
    let color = '#22c55e'; // Green
    if (fillLevel >= 50 && fillLevel < 80) color = '#eab308'; // Yellow
    if (fillLevel >= 80) color = '#ef4444'; // Red
    
    // We use a small SVG inside a divIcon to perfectly mimic colored markers without fetching external pins
    const svgStr = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="#FFFFFF" stroke-width="2" width="32" height="32" style="transform: translate(-50%, -100%);">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
        <circle cx="12" cy="9" r="2.5" fill="#FFFFFF"/>
      </svg>`;
      
    return L.divIcon({
      className: 'custom-bin-marker',
      html: svgStr,
      iconSize: [32, 32],
      iconAnchor: [0, 0], // The offset is handled by the SVG transform
      popupAnchor: [0, -32]
    });
  };

  // Derive valid map coordinates and memoize to avoid re-calculating or crashing
  const validBins = useMemo(() => bins.filter(b => b.location?.lat && b.location?.lng), [bins]);
  
  // Create paths in [lat, lng] array format required by leafet Polyline
  const randomRoutePath = useMemo(() => validBins.map(b => [b.location.lat, b.location.lng]), [validBins]);
  
  const optimizedRoutePath = useMemo(() => {
    return [...validBins].sort((a,b) => {
      // Basic sum of diff for a simple visual demo of "optimized" TSP
      return (a.location.lat - a.location.lng) - (b.location.lat - b.location.lng); 
    }).map(b => [b.location.lat, b.location.lng]);
  }, [validBins]);

  return (
    <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
      <MapContainer 
        center={defaultCenter} 
        zoom={12} 
        style={mapContainerStyle}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {validBins.map(bin => {
          const isUrgent = bin.fillLevel >= 80;
          return (
            <Marker
              key={bin.id}
              position={[bin.location.lat, bin.location.lng]}
              icon={getCustomMarker(bin.fillLevel)}
            >
              <Popup>
                <div style={{ minWidth: '150px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '8px', borderBottom: '1px solid #ccc', paddingBottom: '4px', fontFamily: "'Playfair Display', serif" }}>
                    Bin ID: {bin.id}
                  </div>
                  <div style={{ marginBottom: '4px', fontFamily: "'Crimson Pro', serif" }}><strong>Fill Level:</strong> {bin.fillLevel}%</div>
                  <div style={{ marginBottom: '4px', fontFamily: "'Crimson Pro', serif" }}><strong>Waste Type:</strong> {bin.wasteType || 'MIXED'}</div>
                  <div style={{ marginBottom: '8px', fontFamily: "'Crimson Pro', serif" }}><strong>Est. Revenue:</strong> ₹{bin.revenuePerKg ? (bin.revenuePerKg * (bin.fillLevel * 0.2)).toFixed(0) : 0}</div>
                  <button style={{ width: '100%', padding: '6px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Draw Random vs Optimized Routes depending on prop */}
        {routeType === 'random' && validBins.length > 1 && (
           <Polyline
             positions={randomRoutePath}
             pathOptions={{ color: '#ef4444', opacity: 0.8, weight: 4, dashArray: '5, 10' }}
           />
        )}
        
        {routeType === 'optimized' && validBins.length > 1 && (
           <Polyline
             positions={optimizedRoutePath}
             pathOptions={{ color: '#10b981', opacity: 1, weight: 5 }}
           />
        )}
      </MapContainer>
    </div>
  );
}
