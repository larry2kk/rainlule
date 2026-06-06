import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './RadarMap.css';

const RadarMap = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [radarLayers, setRadarLayers] = useState([]);
  const [isAnimating, setIsAnimating] = useState(true);
  const currentLayerRef = useRef(null);

  const LULEA_CENTER = [65.5837, 22.1553];
  const ZOOM_LEVEL = 11;

  // Generate 48 radar frames (8 hours at 10-min intervals)
  const generateRadarFrames = () => {
    // Generate timestamps for the last 8 hours
    return Array.from({ length: 48 }, (_, i) => {
      const time = new Date(new Date().getTime() - (47 - i) * 10 * 60 * 1000);
      return {
        index: i,
        time: Math.floor(time.getTime() / 1000),
      };
    });
  };

  const createRadarLayer = (frameData) => {
    // SMHI radar data visualization
    // Using their WMS service for precipitation radar
    const timestamp = frameData.time;

    return L.tileLayer.wms(
      'https://opendata.smhi.se/geoserver/ows',
      {
        layers: 'radar:Sweden_reflectivity_30min',
        styles: 'raster',
        format: 'image/png',
        transparent: true,
        opacity: 0.7,
        version: '1.3.0',
        time: new Date(timestamp * 1000).toISOString().split('.')[0] + 'Z',
        tiled: true,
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
    }, 300);

    return () => clearInterval(interval);
  }, [radarLayers, isAnimating]);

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
      <div className="controls">
        <button onClick={() => setIsAnimating(!isAnimating)}>
          {isAnimating ? '⏸ Pause' : '▶ Play'}
        </button>
        <div className="frame-info">
          Frame {currentFrame + 1} / {radarLayers.length}
        </div>
      </div>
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
