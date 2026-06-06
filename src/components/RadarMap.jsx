import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const RadarMap = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [radarLayers, setRadarLayers] = useState([]);
  const [isAnimating, setIsAnimating] = useState(true);
  const currentLayerRef = useRef(null);

  const LULEA_CENTER = [65.5837, 22.1553];
  const ZOOM_LEVEL = 8;

  // Generate radar frame timestamps
  const generateRadarTimestamps = () => {
    const timestamps = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 10 * 60 * 1000);
      const year = time.getUTCFullYear();
      const month = String(time.getUTCMonth() + 1).padStart(2, '0');
      const day = String(time.getUTCDate()).padStart(2, '0');
      const hours = String(time.getUTCHours()).padStart(2, '0');
      const minutes = String(time.getUTCMinutes() - (time.getUTCMinutes() % 10)).padStart(2, '0');

      timestamps.push(`${year}${month}${day}${hours}${minutes}`);
    }

    return timestamps;
  };

  const createRadarLayer = (timestamp) => {
    return L.tileLayer(
      `https://mapservice.smhi.se/maps/mesan/{z}/{x}/{y}.png`,
      {
        opacity: 0.7,
        transparent: true,
        maxNativeZoom: 13,
      }
    );
  };

  // Initialize map once
  useEffect(() => {
    if (mapInstanceRef.current) return;
    if (!mapRef.current) return;

    const newMap = L.map(mapRef.current, {
      zoom: ZOOM_LEVEL,
      center: LULEA_CENTER,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(newMap);

    L.circleMarker(LULEA_CENTER, {
      radius: 6,
      fillColor: '#ff7800',
      color: '#fff',
      weight: 2,
      opacity: 0.8,
      fillOpacity: 0.8,
    }).addTo(newMap).bindPopup('Luleå Center');

    mapInstanceRef.current = newMap;
  }, []);

  // Load radar layers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const timestamps = generateRadarTimestamps();
    const layers = timestamps.map(() => createRadarLayer());

    if (layers.length > 0 && currentLayerRef.current === null) {
      layers[0].addTo(mapInstanceRef.current);
      currentLayerRef.current = layers[0];
    }

    setRadarLayers(layers);
  }, []);

  // Animation loop
  useEffect(() => {
    if (radarLayers.length === 0 || !isAnimating || !mapInstanceRef.current) return;

    const interval = setInterval(() => {
      setCurrentFrame((prev) => {
        const next = (prev + 1) % radarLayers.length;

        if (currentLayerRef.current) {
          mapInstanceRef.current.removeLayer(currentLayerRef.current);
        }

        radarLayers[next].addTo(mapInstanceRef.current);
        currentLayerRef.current = radarLayers[next];

        return next;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [radarLayers, isAnimating]);

  return (
    <div className="radar-container">
      <div ref={mapRef} className="radar-map" />
      <div className="controls">
        <button onClick={() => setIsAnimating(!isAnimating)}>
          {isAnimating ? '⏸ Pause' : '▶ Play'}
        </button>
        <div className="frame-info">
          Frame {currentFrame + 1} / {radarLayers.length}
        </div>
      </div>
    </div>
  );
};

export default RadarMap;
