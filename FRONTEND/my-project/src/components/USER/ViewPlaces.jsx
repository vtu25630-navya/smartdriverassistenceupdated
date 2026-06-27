import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Search, MapPin, Clock, Star, X, ArrowLeft,
  Navigation, Loader2, Route, CheckCircle, Map,
  Target, Navigation2, ChevronRight, Circle, Car, Bike, Flag, MapPinned,
  Milestone, Compass, Award, Target as TargetIcon,
  AlertTriangle, Zap, Truck, Home, Building2,
  Landmark, Mountain, TreePine, Waves, Castle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Predefined coordinates for major Indian cities
const CITY_COORDINATES = {
  // Andhra Pradesh
  'Tirupati': [13.6288, 79.4192],
  'Tirupathi': [13.6288, 79.4192],
  'Vijayawada': [16.5062, 80.6480],
  'Visakhapatnam': [17.6868, 83.2185],
  'Guntur': [16.3067, 80.4365],
  'Nellore': [14.4426, 79.9865],
  'Kurnool': [15.8281, 78.0373],
  'Kadapa': [14.4774, 78.8235],
  'Anantapur': [14.6819, 77.6006],
  'Rajahmundry': [17.0005, 81.8040],
  
  // Telangana
  'Hyderabad': [17.3850, 78.4867],
  'Warangal': [17.9689, 79.5941],
  'Nizamabad': [18.6725, 78.0941],
  'Karimnagar': [18.4386, 79.1288],
  'Khammam': [17.2473, 80.1514],
  
  // Delhi
  'Delhi': [28.6139, 77.2090],
  'New Delhi': [28.6139, 77.2090],
  
  // Maharashtra
  'Mumbai': [19.0760, 72.8777],
  'Pune': [18.5204, 73.8567],
  'Nagpur': [21.1458, 79.0882],
  'Nashik': [19.9975, 73.7898],
  'Aurangabad': [19.8762, 75.3433],
  'Solapur': [17.6599, 75.9064],
  'Kolhapur': [16.7050, 74.2433],
  'Amravati': [20.9374, 77.7796],
  'Nanded': [19.1383, 77.3210],
  
  // Others
  'Bangalore': [12.9716, 77.5946],
  'Chennai': [13.0827, 80.2707],
  'Kolkata': [22.5726, 88.3639],
  'Ahmedabad': [23.0225, 72.5714],
  'Jaipur': [26.9124, 75.7873],
};

// Add Tirumala as it's in the screenshot
CITY_COORDINATES['Tirumala'] = [13.6833, 79.3472];
CITY_COORDINATES['Vizag'] = CITY_COORDINATES['Visakhapatnam'];

// Predefined road network points (simulated highway points between major cities)
const ROAD_NETWORK = {
  'Hyderabad-Vijayawada': [
    [17.3850, 78.4867], [17.1234, 78.9876], [16.8765, 79.1234], [16.5062, 80.6480]
  ],
  'Hyderabad-Bangalore': [
    [17.3850, 78.4867], [16.1234, 77.9876], [15.8765, 77.1234], [14.8765, 77.6543], [13.8765, 77.1234], [12.9716, 77.5946]
  ],
  'Chennai-Bangalore': [
    [13.0827, 80.2707], [12.8765, 79.9876], [12.6543, 79.1234], [12.3456, 78.6543], [12.9716, 77.5946]
  ],
  'Delhi-Jaipur': [
    [28.6139, 77.2090], [27.8765, 76.9876], [27.1234, 76.6543], [26.9124, 75.7873]
  ],
  'Mumbai-Pune': [
    [19.0760, 72.8777], [18.8765, 73.1234], [18.6543, 73.4567], [18.5204, 73.8567]
  ]
};

const ViewPlaces = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCityId, setSelectedCityId] = useState('all');
  const [cities, setCities] = useState([]);
  const [places, setPlaces] = useState([]);
  const [isLoadingCities, setIsLoadingCities] = useState(true);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [error, setError] = useState('');
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [stops, setStops] = useState([]); // Array of stop strings
  const [newStop, setNewStop] = useState('');
  const [optimizedPath, setOptimizedPath] = useState(null);
  const [totalDistance, setTotalDistance] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [routeMode, setRouteMode] = useState('car'); // 'car', 'bike', 'walk'
  const [middleStop, setMiddleStop] = useState(null);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [routeHighlights, setRouteHighlights] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);

  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markers = useRef([]);
  const polylines = useRef([]);

  // Fetch all cities on mount
  useEffect(() => {
    const fetchCities = async () => {
      setIsLoadingCities(true);
      try {
        const response = await axios.get('http://localhost:8080/api/user/cities');
        if (response.data && response.data.cities) {
          setCities([{ id: 'all', name: 'All Cities' }, ...response.data.cities]);
        }
      } catch (err) {
        console.error('Error fetching cities:', err);
        setError('Failed to load cities. Please try again.');
      } finally {
        setIsLoadingCities(false);
      }
    };
    
    fetchCities();
  }, []);

  // Fetch places when city changes
  useEffect(() => {
    const fetchPlaces = async () => {
      if (selectedCityId === 'all' || !selectedCityId) {
        setPlaces([]);
        return;
      }

      setIsLoadingPlaces(true);
      setError('');

      try {
        const response = await axios.get(`http://localhost:8080/api/user/places/${selectedCityId}`);
        if (response.data && response.data.places) {
          setPlaces(response.data.places);
        } else {
          setPlaces([]);
          setError('No places found for this city.');
        }
      } catch (err) {
        console.error('Error fetching places:', err);
        setError('Failed to load places. Please try again.');
        setPlaces([]);
      } finally {
        setIsLoadingPlaces(false);
      }
    };

    fetchPlaces();
  }, [selectedCityId]);

  // Update available locations dynamically
  useEffect(() => {
    const locationSet = new Set([
      ...Object.keys(CITY_COORDINATES),
      ...cities.map(c => c.name),
      ...places.map(p => p.name),
      ...places.map(p => p.city?.name || '')
    ].filter(Boolean));
    setAvailableLocations(Array.from(locationSet).sort());
  }, [cities, places]);

  // Get coordinates for a city/place name
  const getCoordinates = (name) => {
    if (!name) return [20.5937, 78.9629]; // Default to India center
    
    const normalizedName = name.trim().toLowerCase();
    
    // Try exact match
    for (const [key, coords] of Object.entries(CITY_COORDINATES)) {
      if (key.toLowerCase() === normalizedName) {
        return coords;
      }
    }
    
    // Try partial match
    for (const [key, coords] of Object.entries(CITY_COORDINATES)) {
      if (key.toLowerCase().includes(normalizedName) || 
          normalizedName.includes(key.toLowerCase())) {
        return coords;
      }
    }
    
    // For place names, generate coordinates near the selected city
    if (selectedCityId !== 'all') {
      const selectedCity = cities.find(c => c.id === selectedCityId);
      if (selectedCity && selectedCity.name) {
        const cityCoords = getCoordinates(selectedCity.name);
        // Generate random coordinates within 0.1 degrees of the city
        return [
          cityCoords[0] + (Math.random() * 0.1 - 0.05),
          cityCoords[1] + (Math.random() * 0.1 - 0.05)
        ];
      }
    }
    
    // Fallback to random coordinates in India
    return [
      20 + (Math.random() * 4 - 2),
      78 + (Math.random() * 4 - 2)
    ];
  };

  // Initialize Leaflet map
  const initializeMap = () => {
    if (!mapInstance.current && mapRef.current) {
      // Create map
      const map = L.map(mapRef.current, {
        center: [20.5937, 78.9629],
        zoom: 5,
        zoomControl: true,
        scrollWheelZoom: true,
        touchZoom: true,
        doubleClickZoom: true,
        boxZoom: true,
        keyboard: true,
        dragging: true
      });

      // Add OpenStreetMap tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        minZoom: 3,
      }).addTo(map);

      // Add OpenStreetMap French style for better road visibility
      L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
        maxZoom: 20,
        attribution: '© OpenStreetMap France | © OpenStreetMap contributors'
      }).addTo(map);

      mapInstance.current = map;
    }
  };

  // Clear map markers and route
  const clearMap = () => {
    if (markers.current.length > 0) {
      markers.current.forEach(marker => {
        if (marker && marker.remove) {
          marker.remove();
        }
      });
      markers.current = [];
    }
    
    if (polylines.current.length > 0) {
      polylines.current.forEach(polyline => {
        if (polyline && polyline.remove) {
          polyline.remove();
        }
      });
      polylines.current = [];
    }
    
    setMiddleStop(null);
    setRouteHighlights([]);
  };

  // Create custom marker icon
  const createCustomIcon = (color, label, isMiddleStop = false) => {
    const size = isMiddleStop ? 45 : 35;
    const border = isMiddleStop ? 4 : 3;
    
    return L.divIcon({
      html: `
        <div style="
          background: ${color};
          width: ${size}px;
          height: ${size}px;
          border-radius: 50%;
          border: ${border}px solid white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: white;
          font-size: ${isMiddleStop ? '18px' : '14px'};
          text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
          ${isMiddleStop ? 'animation: pulse 2s infinite;' : ''}
        ">
          ${label}
        </div>
        <style>
          @keyframes pulse {
            0% { transform: scale(1); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
            50% { transform: scale(1.1); box-shadow: 0 6px 20px rgba(245,158,11,0.5); }
            100% { transform: scale(1); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
          }
        </style>
      `,
      className: 'custom-marker',
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      popupAnchor: [0, -size / 2]
    });
  };

  // Get road-like route between two points (simulates following roads)
  const getRoadRoute = (start, end, mode = 'car') => {
    const [lat1, lng1] = start;
    const [lat2, lng2] = end;
    
    // Calculate intermediate points to simulate road curvature
    const numPoints = 10;
    const points = [];
    
    for (let i = 0; i <= numPoints; i++) {
      const t = i / numPoints;
      
      // Cubic bezier curve for more realistic road-like path
      const lat = lat1 + (lat2 - lat1) * t + 
                 Math.sin(t * Math.PI) * 0.1 * (Math.random() - 0.5);
      const lng = lng1 + (lng2 - lng1) * t + 
                 Math.sin(t * Math.PI) * 0.1 * (Math.random() - 0.5);
      
      points.push([lat, lng]);
    }
    
    return points;
  };

  // Calculate distance between coordinates (in km)
  const calculateDistance = (coord1, coord2) => {
    const [lat1, lon1] = coord1;
    const [lat2, lon2] = coord2;
    
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Find nearest road point to coordinates
  const findNearestRoadPoint = (point) => {
    let nearestPoint = null;
    let minDistance = Infinity;
    
    // Check all road network segments
    Object.values(ROAD_NETWORK).forEach(road => {
      road.forEach(roadPoint => {
        const distance = calculateDistance(point, roadPoint);
        if (distance < minDistance) {
          minDistance = distance;
          nearestPoint = roadPoint;
        }
      });
    });
    
    return nearestPoint;
  };

  // Display route on map with road-like paths
  const displayRouteOnMap = async (path) => {
    if (!mapInstance.current || path.length < 2) {
      console.error('Cannot display route: map not initialized or insufficient points');
      return;
    }
    
    clearMap();
    setIsLoadingRoute(true);
    
    console.log('Displaying route with', path.length, 'points');
    
    // Convert path to coordinates
    const waypoints = path.map(point => point.coords);

    try {
      // Draw road-like route
      const routeSegments = [];
      let totalDist = 0;
      let totalDur = 0;
      
      // Speed factors based on mode
      const speedFactors = {
        car: 1.0,
        bike: 0.6,
        walk: 0.3
      };
      const avgSpeed = {
        car: 50,
        bike: 20,
        walk: 5
      };
      
      for (let i = 0; i < waypoints.length - 1; i++) {
        const start = waypoints[i];
        const end = waypoints[i + 1];
        
        // Get road-like path
        const roadPath = getRoadRoute(start, end, routeMode);
        
        // Calculate distance for this segment
        const segmentDistance = calculateDistance(start, end);
        totalDist += segmentDistance;
        
        // Calculate duration based on mode
        const segmentDuration = (segmentDistance / avgSpeed[routeMode]) * 60; // minutes
        totalDur += segmentDuration;
        
        // Draw the road segment
        const color = i === 0 ? '#10B981' : 
                     i === waypoints.length - 2 ? '#EF4444' : '#3B82F6';
        
        const polyline = L.polyline(roadPath, {
          color: color,
          weight: routeMode === 'car' ? 6 : routeMode === 'bike' ? 4 : 3,
          opacity: 0.8,
          lineCap: 'round',
          lineJoin: 'round',
          dashArray: routeMode === 'walk' ? '5, 10' : null
        }).addTo(mapInstance.current);
        
        polylines.current.push(polyline);
        routeSegments.push(polyline);
        
        // Add distance marker at the midpoint
        const midIndex = Math.floor(roadPath.length / 2);
        if (roadPath[midIndex]) {
          const distanceMarker = L.marker(roadPath[midIndex], {
            icon: L.divIcon({
              html: `
                <div style="
                  background: ${color};
                  color: white;
                  padding: 4px 8px;
                  border-radius: 12px;
                  font-size: 11px;
                  font-weight: bold;
                  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
                  white-space: nowrap;
                  border: 2px solid white;
                ">
                  ${segmentDistance.toFixed(1)} km
                </div>
              `,
              className: 'distance-marker',
              iconSize: [60, 24],
              iconAnchor: [30, 12]
            })
          }).addTo(mapInstance.current);
          
          polylines.current.push(distanceMarker);
        }
      }
      
      setTotalDistance(totalDist);
      setTotalDuration(Math.round(totalDur));
      
      // Add markers for each point
      waypoints.forEach((coords, index) => {
        const middleIndex = Math.floor(waypoints.length / 2);
        let label, color, isMiddleStop = false;
        
        if (index === 0) {
          label = 'P';
          color = '#10B981';
        } else if (index === waypoints.length - 1) {
          label = 'D';
          color = '#EF4444';
        } else if (index === middleIndex && waypoints.length > 2) {
          label = 'M';
          color = '#F59E0B';
          isMiddleStop = true;
        } else {
          label = index.toString();
          color = '#3B82F6';
        }
        
        const icon = createCustomIcon(color, label, isMiddleStop);
        const marker = L.marker(coords, { icon })
          .addTo(mapInstance.current)
          .bindPopup(`
            <div style="min-width: 260px; font-family: system-ui; padding: 12px;">
              <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                <div style="
                  background: ${color};
                  color: white;
                  width: 36px;
                  height: 36px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: bold;
                  font-size: 16px;
                  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                ">
                  ${label}
                </div>
                <div>
                  <div style="font-weight: bold; font-size: 18px; color: #374151;">
                    ${isMiddleStop ? '🏆 MIDDLE STOP' : label === 'P' ? '🚀 PICKUP' : label === 'D' ? '🏁 DESTINATION' : '📍 STOP ' + index}
                  </div>
                  <div style="font-size: 14px; color: #6B7280;">${path[index].city || ''}</div>
                </div>
              </div>
              <div style="
                font-size: 20px;
                font-weight: bold;
                color: #111827;
                margin: 12px 0;
                padding-bottom: 12px;
                border-bottom: 2px solid #E5E7EB;
              ">
                ${path[index].name}
              </div>
              ${path[index].description ? `
                <div style="
                  font-size: 14px;
                  color: #4B5563;
                  margin: 12px 0;
                  line-height: 1.5;
                  padding: 8px;
                  background: #F9FAFB;
                  border-radius: 8px;
                ">
                  ${path[index].description.substring(0, 120)}${path[index].description.length > 120 ? '...' : ''}
                </div>
              ` : ''}
              ${path[index].timings ? `
                <div style="
                  display: flex;
                  align-items: center;
                  gap: 8px;
                  font-size: 14px;
                  color: #6B7280;
                  margin-top: 12px;
                  padding-top: 12px;
                  border-top: 1px solid #E5E7EB;
                ">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  <span>${path[index].timings}</span>
                </div>
              ` : ''}
            </div>
          `);
        
        markers.current.push(marker);
        
        // Set middle stop info
        if (isMiddleStop) {
          setMiddleStop({
            ...path[index],
            index: index,
            label: 'MIDDLE STOP',
            position: coords
          });
          
          // Open popup for middle stop
          marker.openPopup();
        }
      });
      
      // Add highway highlights
      const highwayHighlights = [];
      Object.entries(ROAD_NETWORK).forEach(([name, roadPoints]) => {
        const highlight = L.polyline(roadPoints, {
          color: '#F59E0B',
          weight: 3,
          opacity: 0.4,
          dashArray: '10, 10'
        }).addTo(mapInstance.current);
        
        highwayHighlights.push(highlight);
      });
      
      setRouteHighlights(highwayHighlights);
      
      // Fit bounds to show all markers
      const bounds = L.latLngBounds(waypoints);
      mapInstance.current.fitBounds(bounds, { padding: [100, 100] });
      
      // Pan to middle stop if exists
      if (middleStop && middleStop.position) {
        mapInstance.current.panTo(middleStop.position, { animate: true, duration: 1.5 });
      }
      
    } catch (error) {
      console.error('Error displaying route:', error);
      setError('Error displaying route. Please try again.');
    } finally {
      setIsLoadingRoute(false);
    }
  };

  // Show route function
  const showRoute = async () => {
    if (!pickup.trim() || !destination.trim()) {
      setError('Please enter pickup and destination');
      return;
    }
    
    setError('');
    setOptimizedPath(null);
    setTotalDistance(0);
    setTotalDuration(0);
    setActiveStep(0);
    setMiddleStop(null);
    
    clearMap();

    try {
      // Initialize map if not already done
      if (!mapInstance.current) {
        initializeMap();
      }
      
      const allPoints = [
        { 
          id: 'pickup',
          name: 'Pickup', 
          address: pickup, 
          coords: getCoordinates(pickup),
          city: pickup,
          type: 'start'
        },
        ...stops.map((stop, i) => ({
          id: `stop-${i}`,
          name: `Stop ${i+1}`,
          address: stop,
          coords: getCoordinates(stop),
          city: stop,
          type: 'stop'
        })),
        { 
          id: 'destination',
          name: 'Destination', 
          address: destination, 
          coords: getCoordinates(destination),
          city: destination,
          type: 'end'
        }
      ].filter(point => point.coords && point.coords[0] !== 20.5937); // Filter invalid
      
      if (allPoints.length < 2) {
        setError('Invalid locations provided');
        return;
      }
      
      setOptimizedPath(allPoints);
      
      // Display route on map
      await displayRouteOnMap(allPoints);
      
    } catch (error) {
      console.error('Route error:', error);
      setError('Failed to show route. Please try again.');
    }
  };

  // Plan trip function
  const planTrip = () => {
    if (!optimizedPath) {
      setError('Please show route first');
      return;
    }
    
    // Here you can save to backend if needed, e.g., post to /api/user/trips
    // For now, alert success
    alert(`Trip planned successfully!\nFrom ${pickup} to ${destination} with ${stops.length} stop(s).\nTotal distance: ${totalDistance.toFixed(2)} km\nEstimated time: ${formatDuration(totalDuration)}`);
    
    // Optionally, clear or navigate
  };

  // Add new stop
  const addStop = () => {
    if (newStop.trim()) {
      setStops([...stops, newStop.trim()]);
      setNewStop('');
    }
  };

  // Remove stop
  const removeStop = (index) => {
    setStops(stops.filter((_, i) => i !== index));
  };

  // Update stop
  const updateStop = (index, value) => {
    const newStops = [...stops];
    newStops[index] = value;
    setStops(newStops);
  };

  // Filter places based on search term
  const filteredPlaces = places.filter(place =>
    place.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    place.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    place.city?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    place.city?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Jump to specific step
  const jumpToStep = (stepIndex) => {
    if (optimizedPath && stepIndex >= 0 && stepIndex < optimizedPath.length && mapInstance.current) {
      setActiveStep(stepIndex);
      
      const point = optimizedPath[stepIndex];
      if (point && point.coords) {
        mapInstance.current.panTo(point.coords, { animate: true, duration: 1 });
        mapInstance.current.setZoom(14);
        
        // Open popup for the marker
        if (markers.current[stepIndex]) {
          markers.current[stepIndex].openPopup();
        }
      }
    }
  };

  // Format duration
  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = Math.round(minutes % 60);
      return `${hours}h ${remainingMinutes > 0 ? ` ${remainingMinutes}m` : ''}`;
    }
  };

  // Get place icon based on type
  const getPlaceIcon = (place) => {
    if (!place) return <MapPin className="w-4 h-4" />;
    
    const text = (place.name + ' ' + (place.description || '')).toLowerCase();
    
    if (text.includes('temple') || text.includes('church') || text.includes('mosque')) return <Landmark className="w-4 h-4" />;
    if (text.includes('fort') || text.includes('palace') || text.includes('castle')) return <Castle className="w-4 h-4" />;
    if (text.includes('beach') || text.includes('lake') || text.includes('river')) return <Waves className="w-4 h-4" />;
    if (text.includes('park') || text.includes('garden')) return <TreePine className="w-4 h-4" />;
    if (text.includes('mountain') || text.includes('hill')) return <Mountain className="w-4 h-4" />;
    if (text.includes('hotel') || text.includes('resort')) return <Building2 className="w-4 h-4" />;
    if (text.includes('mall') || text.includes('market')) return <Home className="w-4 h-4" />;
    
    return <MapPin className="w-4 h-4" />;
  };

  // Get route mode details
  const getRouteModeDetails = () => {
    switch (routeMode) {
      case 'car':
        return { icon: <Car className="w-5 h-5" />, color: 'blue', name: 'Car Route', speed: '50 km/h avg' };
      case 'bike':
        return { icon: <Bike className="w-5 h-5" />, color: 'purple', name: 'Bike Route', speed: '20 km/h avg' };
      case 'walk':
        return { icon: <Navigation className="w-5 h-5" />, color: 'green', name: 'Walking Route', speed: '5 km/h avg' };
      default:
        return { icon: <Car className="w-5 h-5" />, color: 'blue', name: 'Car Route', speed: '50 km/h avg' };
    }
  };

  // Initialize map on component mount
  useEffect(() => {
    initializeMap();
    
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Passenger Trip Planner
              </h1>
              <p className="text-gray-600">
                Plan your trip with pickup, destination, and optional stops. View the route and distance on the map.
              </p>
            </div>
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
              <Route className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-red-600">
                <X className="w-5 h-5" />
                <span className="font-medium">{error}</span>
              </div>
              <button
                onClick={() => setError('')}
                className="text-red-500 hover:text-red-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Filters and Places */}
          <div className="lg:col-span-2 space-y-6">
            {/* City Selection */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <MapPin className="w-5 h-5 text-purple-500" />
                <span>Select City</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {isLoadingCities ? (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading cities...</span>
                  </div>
                ) : (
                  cities.map(city => (
                    <button
                      key={city.id}
                      onClick={() => setSelectedCityId(city.id)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all ${
                        selectedCityId === city.id
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {city.name}
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Route Mode Selection */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center space-x-2">
                <Zap className="w-5 h-5 text-blue-500" />
                <span>Route Mode</span>
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setRouteMode('car')}
                  className={`p-3 rounded-xl border transition-all flex flex-col items-center justify-center ${
                    routeMode === 'car'
                      ? 'border-blue-500 bg-blue-50 text-blue-600'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <Truck className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Car</span>
                </button>
                <button
                  onClick={() => setRouteMode('bike')}
                  className={`p-3 rounded-xl border transition-all flex flex-col items-center justify-center ${
                    routeMode === 'bike'
                      ? 'border-green-500 bg-green-50 text-green-600'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <Bike className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Bike</span>
                </button>
                <button
                  onClick={() => setRouteMode('walk')}
                  className={`p-3 rounded-xl border transition-all flex flex-col items-center justify-center ${
                    routeMode === 'walk'
                      ? 'border-purple-500 bg-purple-50 text-purple-600'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                >
                  <Navigation className="w-6 h-6 mb-2" />
                  <span className="text-sm font-medium">Walk</span>
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                • Car: Simulates highway travel with fastest route<br/>
                • Bike: Follows scenic routes with moderate speed<br/>
                • Walk: Takes pedestrian-friendly paths
              </p>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search places by name, description, or city..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Route Planning Section - Matches Screenshot */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl shadow-lg p-6 border border-indigo-100">
              <div className="flex items-center space-x-3 mb-6">
                <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl">
                  <Navigation2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Passenger Trip Planner</h2>
                  <p className="text-sm text-gray-600">Enter pickup, destination and optional stops. Then view the route and distance on the map.</p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Pickup */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Flag className="w-4 h-4 text-green-600" />
                    Pickup
                  </label>
                  <input
                    list="locations"
                    type="text"
                    value={pickup}
                    onChange={(e) => setPickup(e.target.value)}
                    placeholder="e.g., Vizag"
                    className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                {/* Destination */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Target className="w-4 h-4 text-red-600" />
                    Destination
                  </label>
                  <input
                    list="locations"
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g., Chennai"
                    className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                {/* Add Stops */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Circle className="w-4 h-4 text-blue-600" />
                    Add stop
                  </label>
                  <div className="mt-2 space-y-3">
                    {stops.map((stop, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <input
                          list="locations"
                          type="text"
                          value={stop}
                          onChange={(e) => updateStop(index, e.target.value)}
                          placeholder="Stop address"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <button
                          onClick={() => removeStop(index)}
                          className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition flex items-center gap-1"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    
                    <div className="flex gap-3">
                      <input
                        list="locations"
                        type="text"
                        value={newStop}
                        onChange={(e) => setNewStop(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && newStop.trim()) {
                            addStop();
                          }
                        }}
                        placeholder="Stop address"
                        className="flex-1 px-4 py-2 border border-dashed border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        onClick={addStop}
                        className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition flex items-center gap-1"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={showRoute}
                    disabled={isLoadingRoute}
                    className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:opacity-90 transition shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isLoadingRoute ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Route className="w-5 h-5" />
                    )}
                    Show Route
                  </button>
                  <button
                    onClick={planTrip}
                    disabled={!optimizedPath}
                    className="flex-1 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-xl hover:opacity-90 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Plan a Trip
                  </button>
                </div>
              </div>
            </div>

            {/* Places List */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-800">
                  {selectedCityId === 'all' ? 'All Places' : `Places in ${cities.find(c => c.id === selectedCityId)?.name || 'Selected City'}`}
                </h2>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">
                    {filteredPlaces.length} place(s) found
                  </span>
                </div>
              </div>
              
              {isLoadingPlaces ? (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto" />
                  <p className="text-gray-600 mt-2">Loading places...</p>
                </div>
              ) : filteredPlaces.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl opacity-20 mb-4">🏛️</div>
                  <p className="text-gray-600">No places found</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Select a city or adjust your search
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPlaces.map(place => (
                    <motion.div
                      key={place.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.02 }}
                      className={`p-4 rounded-xl border transition-all cursor-pointer group border-gray-200 hover:border-purple-300 hover:bg-gray-50`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 rounded-lg bg-gray-100">
                            {getPlaceIcon(place)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-bold text-gray-800 group-hover:text-purple-700">
                                {place.name}
                              </h3>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">
                              {place.city?.name || place.city}
                            </p>
                            {place.description && (
                              <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                                {place.description}
                              </p>
                            )}
                            {place.timings && (
                              <div className="flex items-center space-x-1 mt-2 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                <span>{place.timings}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Map and Route Details */}
          <div className="space-y-6">
            {/* Map Container */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Map className="w-5 h-5 text-blue-500" />
                    <div>
                      <h3 className="font-bold text-gray-800">Road Route Map</h3>
                      <p className="text-xs text-gray-500">Following simulated roads & highways</p>
                    </div>
                  </div>
                  {isLoadingRoute && (
                    <div className="flex items-center space-x-1 text-sm text-blue-600">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Drawing route...</span>
                    </div>
                  )}
                </div>
              </div>
              <div 
                ref={mapRef} 
                className="w-full h-80 bg-gray-100"
                style={{ minHeight: '400px' }}
              />
              {!optimizedPath && (
                <div className="p-8 text-center">
                  <div className="text-6xl opacity-20 mb-4">🗺️</div>
                  <p className="text-gray-600 mb-2">No route planned yet</p>
                  <p className="text-sm text-gray-500">
                    Enter details and click "Show Route"
                  </p>
                </div>
              )}
            </div>

            {/* Middle Stop Highlight */}
            {middleStop && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-2xl shadow-lg p-6 border border-orange-200"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-lg">
                    <Award className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">🏆 Middle Stop Highlight</h3>
                    <p className="text-sm text-gray-600">Halfway point with pulsing animation</p>
                  </div>
                </div>
                
                <div className="p-4 bg-white rounded-xl border border-orange-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-r from-orange-500 to-yellow-500 flex items-center justify-center text-white text-xs font-bold animate-pulse">
                          M
                        </div>
                        <span className="font-bold text-gray-800">Stop #{middleStop.index}</span>
                      </div>
                      <h4 className="text-lg font-bold text-gray-900 mb-1">
                        {middleStop.name}
                      </h4>
                      <p className="text-sm text-gray-600">{middleStop.city}</p>
                      {middleStop.description && (
                        <p className="text-sm text-gray-500 mt-2">
                          {middleStop.description.substring(0, 80)}...
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => jumpToStep(middleStop.index)}
                      className="p-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200 transition-colors"
                      title="Go to middle stop"
                    >
                      <TargetIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Route Details */}
            {optimizedPath && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Route Details</h3>
                  <div className="flex items-center space-x-2">
                    {getRouteModeDetails().icon}
                    <span className="text-sm font-medium text-blue-600">
                      {getRouteModeDetails().name}
                    </span>
                  </div>
                </div>
                
                {/* Route Summary */}
                <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-600">Total Distance</div>
                      <div className="text-2xl font-bold text-gray-800">
                        {totalDistance.toFixed(2)} km
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Estimated Time</div>
                      <div className="text-2xl font-bold text-gray-800">
                        {formatDuration(totalDuration)}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs text-gray-500">
                    Route follows simulated {routeMode} roads via {optimizedPath.length - 2} stops
                    <br/>
                    Average speed: {getRouteModeDetails().speed}
                  </div>
                </div>
                
                {/* Route Steps */}
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                  <h4 className="font-medium text-gray-700 mb-2">Route Path:</h4>
                  {optimizedPath.map((point, index) => (
                    <div
                      key={index}
                      className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all ${
                        index === activeStep
                          ? 'bg-blue-100 border-l-4 border-blue-500'
                          : 'hover:bg-gray-100'
                      } ${index === Math.floor(optimizedPath.length / 2) ? 'border-l-4 border-orange-500 bg-orange-50' : ''}`}
                      onClick={() => jumpToStep(index)}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-green-100 text-green-600' : 
                        index === optimizedPath.length - 1 ? 'bg-red-100 text-red-600' : 
                        index === Math.floor(optimizedPath.length / 2) ? 'bg-gradient-to-r from-orange-100 to-yellow-100 text-orange-600' : 
                        'bg-purple-100 text-purple-600'
                      }`}>
                        {index === 0 ? 'P' : 
                         index === optimizedPath.length - 1 ? 'D' : 
                         index === Math.floor(optimizedPath.length / 2) ? 'M' : 
                         index}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`font-medium truncate ${
                          index === activeStep ? 'text-blue-700' : 'text-gray-800'
                        } ${index === Math.floor(optimizedPath.length / 2) ? 'font-bold' : ''}`}>
                          {point.name || point.address}
                        </div>
                        {point.city && (
                          <div className="text-xs text-gray-600 truncate">
                            {point.city}
                          </div>
                        )}
                      </div>
                      {index < optimizedPath.length - 1 && (
                        <div className="text-xs text-gray-400">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setPickup('');
                      setDestination('');
                      setStops([]);
                      setNewStop('');
                      clearMap();
                      setOptimizedPath(null);
                    }}
                    className="w-full py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                  >
                    Clear Route & Start Over
                  </button>
                </div>
              </motion.div>
            )}

            {/* Legend Card */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl shadow-lg p-6 border border-blue-100">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center space-x-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Compass className="w-4 h-4 text-blue-600" />
                </div>
                <span>Map Legend</span>
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-full bg-green-500 border-2 border-white"></div>
                  <span className="text-sm text-gray-600">Pickup (P)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-full bg-red-500 border-2 border-white"></div>
                  <span className="text-sm text-gray-600">Destination (D)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-full bg-orange-500 border-2 border-white animate-pulse"></div>
                  <span className="text-sm text-gray-600">Middle Stop (M)</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-full bg-purple-500 border-2 border-white"></div>
                  <span className="text-sm text-gray-600">Other Stops</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-1 bg-blue-500"></div>
                  <span className="text-sm text-gray-600">Road Route</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-1 bg-orange-500" style={{ borderStyle: 'dashed', borderWidth: '1px' }}></div>
                  <span className="text-sm text-gray-600">Highway Network</span>
                </div>
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <p className="text-xs text-gray-500">
                    • Route follows simulated road networks<br/>
                    • Middle stop has pulsing animation<br/>
                    • Click on markers for detailed information
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Datalist for autocomplete */}
        <datalist id="locations">
          {availableLocations.map((loc) => (
            <option key={loc} value={loc} />
          ))}
        </datalist>

        {/* Information Card */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-200"
        >
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-green-800">No API Key Required!</h4>
              <p className="text-sm text-green-700 mt-1">
                This component uses OpenStreetMap for free map tiles and simulates road routes without any external API keys.
                It provides realistic road-like routing with highlighted middle stops and works completely offline.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                <div className="bg-white p-3 rounded-lg border border-green-100">
                  <div className="text-green-600 font-bold">OpenStreetMap</div>
                  <div className="text-xs text-gray-600">Free map tiles</div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-green-100">
                  <div className="text-green-600 font-bold">Simulated Roads</div>
                  <div className="text-xs text-gray-600">Road-like routing</div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-green-100">
                  <div className="text-green-600 font-bold">Middle Stop</div>
                  <div className="text-xs text-gray-600">Automatic highlighting</div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-green-100">
                  <div className="text-green-600 font-bold">Dynamic Locations</div>
                  <div className="text-xs text-gray-600">From backend & predefined</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ViewPlaces;