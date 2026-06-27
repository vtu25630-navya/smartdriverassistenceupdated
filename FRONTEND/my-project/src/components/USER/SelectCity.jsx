import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Calendar, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const SelectCity = () => {
  const navigate = useNavigate();
  const [selectedCity, setSelectedCity] = useState(null);
  const [tripDate, setTripDate] = useState('');
  const [cities, setCities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isPlanningTrip, setIsPlanningTrip] = useState(false);
  const [planTripError, setPlanTripError] = useState('');
  const [cityDetails, setCityDetails] = useState(null);

  useEffect(() => {
    const fetchCities = async () => {
      setIsLoading(true);
      setError('');
      try {
        const response = await axios.get('http://localhost:8080/api/user/cities');
        const fetchedCities = response.data.cities.map(city => ({
          id: city.id,
          name: city.name,
          country: 'India', // Placeholder as API doesn't provide country
          image: city.name.includes('Tirupathi') ? '🏛️' : '🏙️', // Map based on city name
          bestTime: 'Year-round', // Placeholder as API doesn't provide bestTime
          attractions: 20, // Placeholder as API doesn't provide attractions
          description: city.description
        }));
        setCities(fetchedCities);
      } catch (error) {
        setError(error.response?.data?.error || 'Failed to fetch cities.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchCities();
  }, []);

  const handlePlanTrip = async () => {
    if (!selectedCity) return;
    setIsPlanningTrip(true);
    setPlanTripError('');
    try {
      const response = await axios.get(`http://localhost:8080/api/user/city/${selectedCity.id}`);
      setCityDetails(response.data.city);
      // Navigate to a trip planning page with city ID
        {
        state: { city: response.data.city, tripDate }
      };
    } catch (error) {
      setPlanTripError(error.response?.data?.error || 'Failed to fetch city details.');
    } finally {
      setIsPlanningTrip(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-emerald-100 to-green-100 rounded-full -ml-24 -mt-24 opacity-40"></div>
      <div className="absolute bottom-4 right-4 text-5xl opacity-10">📍</div>
      
      <div className="relative z-10">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-emerald-500 to-green-500 rounded-xl">
            <Navigation className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Select Your Destination</h2>
        </div>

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

        {/* Trip Date Selection */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-3">When are you planning to travel?</label>
          <div className="flex items-center space-x-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <input
              type="date"
              value={tripDate}
              onChange={(e) => setTripDate(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-300"
            />
          </div>
        </div>

        {/* Cities Selection */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading cities...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cities.map((city) => (
              <div
                key={city.id}
                onClick={() => setSelectedCity(city)}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 ${
                  selectedCity?.id === city.id
                    ? 'border-emerald-500 bg-emerald-50 shadow-lg'
                    : 'border-gray-200 bg-gray-50 hover:border-emerald-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className="text-4xl">{city.image}</div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800">{city.name}</h3>
                    <p className="text-gray-600">{city.country}</p>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>🕐 {city.bestTime}</span>
                      <span>🏛️ {city.attractions} places</span>
                    </div>
                  </div>
                  {selectedCity?.id === city.id && (
                    <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && cities.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <div className="text-6xl mb-4 opacity-20">🏙️</div>
            <p>No cities available to select.</p>
          </div>
        )}

        {/* Selected City Details */}
        {selectedCity && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-6 bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl text-white"
          >
            {planTripError && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-rose-100 flex items-center space-x-1 mb-4"
              >
                <X className="w-4 h-4" />
                <span>{planTripError}</span>
              </motion.p>
            )}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold mb-2">Perfect Choice! 🎯</h3>
                <p className="text-emerald-100">
                  {cityDetails ? (
                    <>
                      You've selected {cityDetails.name}. {cityDetails.description}
                    </>
                  ) : (
                    <>
                      You've selected {selectedCity.name}, {selectedCity.country}. Ready to explore {selectedCity.attractions} amazing places?
                    </>
                  )}
                </p>
              </div>
              <button
                onClick={handlePlanTrip}
                disabled={isPlanningTrip || !selectedCity}
                className={`px-6 py-3 bg-white text-emerald-600 font-semibold rounded-xl hover:shadow-lg transition-all duration-300 ${
                  isPlanningTrip ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isPlanningTrip ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                    <span>Planning...</span>
                  </div>
                ) : (
                  'Plan Trip'
                )}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default SelectCity;
