import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './RadarMap.css';

const RadarMap = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [radarLayers, setRadarLayers] = useState([]);
  const currentLayerRef = useRef(null);

  const LULEA_CENTER = [65.5837, 22.1553];
  const ZOOM_LEVEL = 11;

  // Generate radar frame timestamps for SMHI data
  const generateRadarFrames = () => {
    return Array.from({ length: 48 }, (_, i) => {
      const time = new Date(new Date().getTime() - (47 - i) * 10 * 60 * 1000);
      const year = time.getUTCFullYear();
      const month = String(time.getUTCMonth() + 1).padStart(2, '0');
      const day = String(time.getUTCDate()).padStart(2, '0');
      const hours = String(time.getUTCHours()).padStart(2, '0');
      const minutes = String(Math.floor(time.getUTCMinutes() / 10) * 10).padStart(2, '0');

      return {
        index: i,
        timestamp: `${year}${month}${day}${hours}${minutes}`,
        isoTime: time.toISOString(),
      };
    });
  };

  const createRadarLayer = (frameData) => {
    // SMHI precipitation radar via WMS
    return L.tileLayer.wms(
      'https://maps.smhi.se/geoserver/ows',
      {
        layers: 'smhi:Reflectivity_BALTRAD',
        format: 'image/png',
        transparent: true,
        opacity: 0.85,
        version: '1.3.0',
        zindex: 100,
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

    const frames = generateRadarFrames();
    const layers = frames.map((frame) => createRadarLayer(frame));

    if (layers.length > 0 && currentLayerRef.current === null) {
      layers[0].addTo(mapInstanceRef.current);
      currentLayerRef.current = layers[0];
    }

    setRadarLayers(layers);
  }, []);

  // Auto-play animation
  useEffect(() => {
    if (radarLayers.length === 0 || !mapInstanceRef.current) return;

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
    }, 400);

    return () => clearInterval(interval);
  }, [radarLayers]);

  // Handle slider change
  const handleSliderChange = (e) => {
    const frame = parseInt(e.target.value);
    setCurrentFrame(frame);

    if (currentLayerRef.current) {
      mapInstanceRef.current.removeLayer(currentLayerRef.current);
    }

    radarLayers[frame].addTo(mapInstanceRef.current);
    currentLayerRef.current = radarLayers[frame];
  };

  return (
    <div className="radar-container">
      <div ref={mapRef} className="radar-map" />
      <div className="slider-container">
        <input
          type="range"
          min="0"
          max={radarLayers.length - 1}
          value={currentFrame}
          onChange={handleSliderChange}
          className="frame-slider"
        />
      </div>
    </div>
  );
};

export default RadarMap;
