import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Hotel, Star, MapPin, X, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { debounce } from 'lodash';

// TypeScript interfaces (uncomment for TypeScript)
// interface City {
//   id: number | null;
//   name: string;
// }
// interface Hotel {
//   id: number;
//   name: string;
//   city: string;
//   type: string;
//   image: string;
//   rating: number;
//   price: number;
//   amenities: string[];
//   description: string;
//   googleMapsLink: string;
// }

const ViewHotels = ({ onBookHotel }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [selectedCity, setSelectedCity] = useState('All');
  const [cities, setCities] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 2;

  const GOOGLE_MAPS_API_KEY = 'AIzaSyCUA3uUquQ88On7YaIFbBpByARvNj64GAU';

  useEffect(() => {
    const fetchCities = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await axios.get('http://localhost:8080/api/user/cities');
        setCities([{ id: null, name: 'All' }, ...response.data.cities]);
      } catch (error) {
        if (retryCount < maxRetries) {
          setRetryCount(retryCount + 1);
          setTimeout(fetchCities, 1000);
        } else {
          setError(error.response?.data?.error || 'Failed to fetch cities.');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchCities();
  }, [retryCount]);

  const fetchHotels = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      let fetchedHotels = [];
      if (selectedCity === 'All') {
        const hotelPromises = cities
          .filter((city) => city.id !== null)
          .map((city) => axios.get(`http://localhost:8080/api/user/hotels/${city.id}`));
        const responses = await Promise.allSettled(hotelPromises);
        fetchedHotels = responses
          .filter((response) => response.status === 'fulfilled')
          .flatMap((response) =>
            response.value.data.hotels.map((hotel) => ({
              id: hotel.id,
              name: hotel.name,
              city: hotel.city.name,
              type: 'Hotel',
              image: '🏨',
              rating: 4.5,
              price: hotel.expectedPrice,
              amenities: ['🛏️ Rooms', '🍽️ Dining'],
              description: hotel.description || 'No description available',
              googleMapsLink: hotel.googleMapsLink || '#',
            }))
          );
      } else {
        const response = await axios.get(`http://localhost:8080/api/user/hotels/${selectedCity}`);
        fetchedHotels = response.data.hotels.map((hotel) => ({
          id: hotel.id,
          name: hotel.name,
          city: hotel.city.name,
          type: 'Hotel',
          image: '🏨',
          rating: 4.5,
          price: hotel.expectedPrice,
          amenities: ['🛏️ Rooms', '🍽️ Dining'],
          description: hotel.description || 'No description available',
          googleMapsLink: hotel.googleMapsLink || '#',
        }));
      }
      setHotels(fetchedHotels);
    } catch (error) {
      if (retryCount < maxRetries) {
        setRetryCount(retryCount + 1);
        setTimeout(fetchHotels, 1000);
      } else {
        setError(error.response?.data?.error || 'Failed to fetch hotels.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedCity, cities, retryCount]);

  useEffect(() => {
    if (selectedCity && cities.length > 0) {
      fetchHotels();
    }
  }, [selectedCity, cities, fetchHotels]);

  const getEmbedUrl = (placeName, originalLink) => {
    if (!GOOGLE_MAPS_API_KEY) {
      return originalLink || '#';
    }
    if (originalLink && originalLink.includes('maps/embed')) {
      return originalLink;
    }
    const encodedPlace = encodeURIComponent(placeName);
    return `https://www.google.com/maps/embed/v1/place?key=${GOOGLE_MAPS_API_KEY}&q=${encodedPlace}`;
  };

  const debouncedSearch = useCallback(
    debounce((value) => setSearchTerm(value), 300),
    []
  );

  const filteredHotels = hotels.filter(
    (hotel) =>
      hotel.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      hotel.price >= priceRange[0] &&
      hotel.price <= priceRange[1]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative overflow-hidden max-w-7xl mx-auto"
    >
      <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full -ml-24 -mt-24 opacity-40"></div>
      <div className="absolute bottom-4 right-4 text-5xl opacity-10">🏨</div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-300"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
              <Hotel className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Available Hotels</h2>
          </div>
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-rose-600 flex items-center space-x-1 mb-4"
          >
            <X className="w-4 h-4" />
            <span>{error}</span>
            <button
              onClick={() => {
                setRetryCount(0);
                fetchHotels();
              }}
              className="ml-2 text-sm text-amber-600 hover:underline"
              aria-label="Retry fetching hotels"
            >
              Retry
            </button>
          </motion.p>
        )}

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search hotels..."
                onChange={(e) => debouncedSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300"
                aria-label="Search hotels"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {cities.map((city) => (
              <button
                key={city.id || 'all'}
                onClick={() => setSelectedCity(city.id || 'All')}
                className={`px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                  selectedCity === (city.id || 'All')
                    ? 'bg-amber-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                aria-label={`Filter by ${city.name}`}
              >
                {city.name}
              </button>
            ))}
          </div>
          <div className="flex-1 min-w-48">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price Range: ${priceRange[0]} - ${priceRange[1]}
            </label>
            <div className="flex gap-2">
              <input
                type="range"
                min="0"
                max="10000"
                value={priceRange[0]}
                onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                aria-label="Minimum price"
              />
              <input
                type="range"
                min="0"
                max="10000"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                aria-label="Maximum price"
              />
            </div>
          </div>
          <button
            className="flex items-center space-x-2 px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300"
            aria-label="More filters"
          >
            <Filter className="w-5 h-5" />
            <span>More Filters</span>
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading hotels...</p>
          </div>
        ) : filteredHotels.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-6xl mb-4 opacity-20">🏨</div>
            <p>No hotels found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHotels.map((hotel) => (
              <motion.div
                key={hotel.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-100 group hover:shadow-lg transition-all duration-300"
              >
                <div className="text-center mb-4">
                  <div className="text-5xl mb-3">{hotel.image}</div>
                  <h3 className="text-lg font-bold text-gray-800 mb-1">{hotel.name}</h3>
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600 mb-2">
                    <MapPin className="w-4 h-4" />
                    <span>{hotel.city}</span>
                  </div>
                  <span className="inline-block px-2 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-medium">
                    {hotel.type}
                  </span>
                </div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-medium text-gray-700">{hotel.rating}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-800">${hotel.price}</div>
                    <div className="text-xs text-gray-500">per night</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 mb-4">
                  {hotel.amenities.map((amenity, index) => (
                    <span key={index} className="px-2 py-1 bg-white text-gray-600 rounded-lg text-xs">
                      {amenity}
                    </span>
                  ))}
                </div>
                <div className="mb-4">
                  <p className="text-gray-600 text-sm">{hotel.description}</p>
                </div>
                <div className="relative mb-4">
                  <iframe
                    src={getEmbedUrl(hotel.name, hotel.googleMapsLink)}
                    width="100%"
                    height="200"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Map for ${hotel.name}`}
                    className="rounded-xl"
                  ></iframe>
                </div>
                <button
                  onClick={() => onBookHotel({ id: hotel.id, name: hotel.name, price: hotel.price, city: hotel.city })}
                  className="w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium"
                  aria-label={`Book ${hotel.name}`}
                >
                  Book Hotel
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ViewHotels;