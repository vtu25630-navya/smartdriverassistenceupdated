import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MapPin, Star, X, Map } from 'lucide-react';
import axios from 'axios';

const ViewCities = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cities, setCities] = useState([]);
  const [places, setPlaces] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [error, setError] = useState('');
  const [placesError, setPlacesError] = useState('');

  // Fetch cities on component mount
  useEffect(() => {
    const fetchCities = async () => {
      setIsLoadingCities(true);
      setError('');
      try {
        const response = await axios.get('http://localhost:8080/api/user/cities');
        const fetchedCities = response.data.cities.map((city) => ({
          id: city.id,
          name: city.name,
          country: 'India', // Placeholder, update if API provides country
          image: city.name.toLowerCase().includes('tirupathi') ? '🏛️' : '🏙️',
          rating: 4.5, // Placeholder, update if API provides rating
          travelers: '1M', // Placeholder, update if API provides travelers
          description: city.description || 'No description available',
        }));
        setCities(fetchedCities);
      } catch (error) {
        setError(error.response?.data?.error || 'Failed to fetch cities.');
      } finally {
        setIsLoadingCities(false);
      }
    };
    fetchCities();
  }, []);

  // Fetch places for a selected city
  const fetchPlaces = async (cityId) => {
    setIsLoadingPlaces(true);
    setPlacesError('');
    setPlaces([]);
    try {
      const response = await axios.get(`http://localhost:8080/api/user/places/${cityId}`);
      const fetchedPlaces = response.data.places.map((place) => ({
        id: place.id,
        name: place.name,
        description: place.description || 'No description available',
        timings: place.timings || 'Not specified',
        googleMapsLink: place.googleMapsLink || '#',
      }));
      setPlaces(fetchedPlaces);
      setSelectedCity(cities.find((city) => city.id === cityId));
    } catch (error) {
      setPlacesError(error.response?.data?.error || 'Failed to fetch places.');
    } finally {
      setIsLoadingPlaces(false);
    }
  };

  // Filter cities based on search term
  const filteredCities = cities.filter(
    (city) =>
      city.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      city.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle closing the places view
  const handleClosePlaces = () => {
    setSelectedCity(null);
    setPlaces([]);
    setPlacesError('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative overflow-hidden max-w-7xl mx-auto"
    >
      {/* Background Decorations */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-blue-100 to-cyan-100 rounded-full -mr-24 -mt-24 opacity-40"></div>
      <div className="absolute bottom-4 left-4 text-5xl opacity-10">🌍</div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">
              {selectedCity ? `Places in ${selectedCity.name}` : 'Explore Cities'}
            </h2>
          </div>
          {selectedCity && (
            <button
              onClick={handleClosePlaces}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-all duration-300"
              aria-label="Back to cities"
            >
              <X className="w-5 h-5" />
              <span>Back to Cities</span>
            </button>
          )}
        </div>

        {/* Error Message for Cities */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-rose-600 flex items-center space-x-1 mb-4"
          >
            <X className="w-4 h-4" />
            <span>{error}</span>
          </motion.p>
        )}

        {/* Search and Filter */}
        {!selectedCity && (
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search cities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300"
                  aria-label="Search cities"
                />
              </div>
            </div>
            <button
              className="flex items-center space-x-2 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300"
              aria-label="Filter cities"
            >
              <Filter className="w-5 h-5" />
              <span>Filter</span>
            </button>
          </div>
        )}

        {/* Cities or Places Display */}
        {selectedCity ? (
          <>
            {/* Error Message for Places */}
            {placesError && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-rose-600 flex items-center space-x-1 mb-4"
              >
                <X className="w-4 h-4" />
                <span>{placesError}</span>
              </motion.p>
            )}

            {/* Loading State for Places */}
            {isLoadingPlaces ? (
              <div className="text-center py-12">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading places...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {places.length > 0 ? (
                  places.map((place) => (
                    <motion.div
                      key={place.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-100 group hover:shadow-lg transition-all duration-300"
                    >
                      <div className="text-6xl text-center mb-4">📍</div>
                      <div className="text-center mb-4">
                        <h3 className="text-xl font-bold text-gray-800 mb-1">{place.name}</h3>
                        <p className="text-sm text-gray-500 mb-2">{place.description}</p>
                        <p className="text-sm text-gray-600">Timings: {place.timings}</p>
                      </div>
                      <a
                        href={place.googleMapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center space-x-2 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium"
                        aria-label={`View ${place.name} on Google Maps`}
                      >
                        <Map className="w-5 h-5" />
                        <span>View on Map</span>
                      </a>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-500 col-span-full">
                    <div className="text-6xl mb-4 opacity-20">📍</div>
                    <p>No places found for this city.</p>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            {/* Loading State for Cities */}
            {isLoadingCities ? (
              <div className="text-center py-12">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading cities...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCities.length > 0 ? (
                  filteredCities.map((city) => (
                    <motion.div
                      key={city.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-100 group hover:shadow-lg transition-all duration-300"
                    >
                      <div className="text-6xl text-center mb-4">{city.image}</div>
                      <div className="text-center mb-4">
                        <h3 className="text-xl font-bold text-gray-800 mb-1">{city.name}</h3>
                        <p className="text-gray-600 mb-2">{city.country}</p>
                        <p className="text-sm text-gray-500">{city.description}</p>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-medium text-gray-700">{city.rating}</span>
                        </div>
                        <div className="text-sm text-gray-600">👥 {city.travelers}</div>
                      </div>
                      <button
                        onClick={() => fetchPlaces(city.id)}
                        className="w-full py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium"
                        aria-label={`Explore places in ${city.name}`}
                      >
                        Explore City
                      </button>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-12 text-gray-500 col-span-full">
                    <div className="text-6xl mb-4 opacity-20">🏙️</div>
                    <p>No cities found matching your search.</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
};

export default ViewCities;