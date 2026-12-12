import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Polygon, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const CASABLANCA = [33.5731, -7.5898];

export default function Map({ height = 420, onSectorSelect, sites = [] }) {
  const [sectors, setSectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadSectors() {
      const token = localStorage.getItem('auth_token'); 

      try {
        const response = await fetch('http://localhost:3000/api/sectors?active=true', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load sectors');
        setSectors(data.sectors || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSectors();
  }, []);

  function MapClickHandler() {
    useMapEvents({
      click(event) {
        if (onSectorSelect) {
          onSectorSelect(null, {
            type: 'Point',
            coordinates: [event.latlng.lng, event.latlng.lat]
          });
        }
      }
    });

    return null;
  }

  return (
    <>
      {loading && <p className="map-message">Loading sectors...</p>}
      {error && <p className="map-message map-error">{error}</p>}

      <MapContainer
        center={CASABLANCA}
        zoom={12}
        scrollWheelZoom
        style={{ height, width: '100%' }}
        className="fixnear-map"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler />

        {sectors.map(sector => {
          const ring = sector.boundary?.coordinates?.[0] || [];
          const positions = ring.map(([longitude, latitude]) => [latitude, longitude]);

          return (
            <Polygon
              key={sector._id}
              positions={positions}
              eventHandlers={{
                click(event) {
                  event.originalEvent?.stopPropagation();

                  const { lat, lng } = event.latlng;

                  if (onSectorSelect) {
                    onSectorSelect(sector, {
                      type: 'Point',
                      coordinates: [lng, lat]
                    });
                  }
                }
              }}
              pathOptions={{ color: '#0f766e', fillColor: '#14b8a6', fillOpacity: 0.12, weight: 2 }}
            >
              <Popup><strong>{sector.name}</strong></Popup>
            </Polygon>
          );
        })}

        {sites.map(site => {
          const [longitude, latitude] = site.location?.coordinates || [];
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return null;

          return (
            <CircleMarker
              key={site._id}
              center={[latitude, longitude]}
              radius={9}
              pathOptions={{ color: '#7c2d12', fillColor: '#f97316', fillOpacity: 0.95, weight: 2 }}
            >
              <Popup>
                <strong>{site.name}</strong>
                <br />
                {site.address}
                <br />
                {site.sector?.name}
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </>
  );
}
