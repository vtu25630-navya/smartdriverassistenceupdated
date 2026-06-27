import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Hotel, Star, Calendar, Compass, X } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const UserDashboardOverview = () => {
  const [stats, setStats] = useState([]);
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [recommendedDestinations, setRecommendedDestinations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem('user'))
  const userId = user.user.id;

  // Fetch data
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('userToken'); // Adjust based on your auth mechanism
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const response = await axios.get(`http://localhost:8080/api/user/stats?userId=${userId}`, config);
      console.log('Fetched Stats:', response.data);
      const statsData = response.data || {};
      setStats([
        {
          label: 'Cities Visited',
          value: statsData.citiesVisited?.toString() || '0',
          icon: <MapPin className="w-6 h-6" />,
          color: 'text-blue-600',
          bgColor: 'from-blue-500 to-cyan-500',
        },
        {
          label: 'Hotels Booked',
          value: statsData.hotelsBooked?.toString() || '0',
          icon: <Hotel className="w-6 h-6" />,
          color: 'text-emerald-600',
          bgColor: 'from-emerald-500 to-green-500',
        },
        {
          label: 'Places Explored',
          value: statsData.placesExplored?.toString() || '0',
          icon: <Compass className="w-6 h-6" />,
          color: 'text-amber-600',
          bgColor: 'from-amber-500 to-orange-500',
        },
        {
          label: 'Trip Rating',
          value: statsData.tripRating ? `${statsData.tripRating.toFixed(1)}/5` : '0.0/5',
          icon: <Star className="w-6 h-6" />,
          color: 'text-purple-600',
          bgColor: 'from-purple-500 to-pink-500',
        },
      ]);
    } catch (error) {
      console.error('Stats Fetch Error:', error);
      setError(
        error.response?.status === 401
          ? 'Unauthorized: Please log in.'
          : error.response?.data?.error || 'Failed to fetch stats.'
      );
    }
  };

  const fetchTrips = async () => {
    try {
      const token = localStorage.getItem('userToken');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      const response = await axios.get(`http://localhost:8080/api/user/trips?userId=${userId}`, config);
      console.log('Fetched Trips:', response.data);
      setUpcomingTrips(response.data.trips || []);
    } catch (error) {
      console.error('Trips Fetch Error:', error);
      setError(
        error.response?.status === 401
          ? 'Unauthorized: Please log in.'
          : error.response?.data?.error || 'Failed to fetch upcoming trips.'
      );
    }
  };

  const fetchRecommendedDestinations = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/user/cities');
      console.log('Fetched Cities:', response.data);
      const cities = (response.data.cities || []).map(city => ({
        id: city.id,
        name: city.name,
        image: city.name.includes('Tirupathi') ? '🏔️' : '🏛️', // Customize based on city
        travelers: city.travelers || 'N/A', // Assume backend provides travelers count
        rating: city.rating || 4.0, // Assume backend provides rating
      }));
      // Sort by rating and take top 3 for recommendations
      setRecommendedDestinations(cities.sort((a, b) => b.rating - a.rating).slice(0, 3));
    } catch (error) {
      console.error('Cities Fetch Error:', error);
      setError(error.response?.data?.error || 'Failed to fetch recommended destinations.');
    }
  };

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError('');
      try {
        await Promise.all([fetchStats(), fetchTrips(), fetchRecommendedDestinations()]);
      } catch (error) {
        console.error('Data Fetch Error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6">
      {/* Error Message */}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-sm text-rose-600 flex items-center space-x-1"
        >
          <X className="w-4 h-4" />
          <span>{error}</span>
        </motion.p>
      )}

      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-4 md:p-6 text-white shadow-lg overflow-hidden"
      >
        <div className="absolute top-4 right-4 text-4xl opacity-20">✈️</div>
        <div className="absolute bottom-4 left-4 text-3xl opacity-20">🏕️</div>
        <div className="relative z-10">
          <h1 className="text-xl md:text-3xl font-bold mb-2">Welcome back, Traveler! 🌍</h1>
          <p className="text-blue-100 text-sm md:text-base">
            Ready for your next adventure? Discover amazing places and book your stay.
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 mt-2 text-sm md:text-base">Loading dashboard...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100 relative overflow-hidden group hover:shadow-xl transition-all duration-300"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}
              ></div>
              <div className="absolute top-2 right-2 text-2xl opacity-10">
                {stat.label === 'Cities Visited' && '🏙️'}
                {stat.label === 'Hotels Booked' && '🏨'}
                {stat.label === 'Places Explored' && '🗺️'}
                {stat.label === 'Trip Rating' && '⭐'}
              </div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.bgColor} text-white shadow-lg`}>
                    {stat.icon}
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                <p className="text-gray-600 text-sm md:text-base">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Upcoming Trips */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-100 to-cyan-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-xl">
                  <Calendar className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
                </div>
                <h2 className="text-lg md:text-xl font-bold text-gray-800">Upcoming Trips</h2>
              </div>
              <button
                onClick={() => navigate('/user/trips')}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm md:text-base"
              >
                View All
              </button>
            </div>
            {isLoading ? (
              <p className="text-gray-600 text-center text-sm md:text-base">Loading trips...</p>
            ) : upcomingTrips.length === 0 ? (
              <p className="text-gray-600 text-center text-sm md:text-base">No upcoming trips.</p>
            ) : (
              <div className="space-y-4">
                {upcomingTrips.map((trip) => (
                  <div
                    key={trip.id}
                    className="flex items-center justify-between p-3 md:p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">✈️</div>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm md:text-base">{trip.destination}</p>
                        <p className="text-xs md:text-sm text-gray-600">{trip.hotel}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs md:text-sm text-gray-600">{trip.date}</p>
                      <span
                        className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          trip.status === 'Confirmed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {trip.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recommended Destinations */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100 relative overflow-hidden"
        >
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-amber-100 to-orange-100 rounded-full -ml-16 -mb-16 opacity-50"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-amber-100 rounded-xl">
                  <Compass className="w-5 h-5 md:w-6 md:h-6 text-amber-600" />
                </div>
                <h2 className="text-lg md:text-xl font-bold text-gray-800">Recommended For You</h2>
              </div>
              <button
                onClick={() => navigate('/user/destinations')}
                className="text-amber-600 hover:text-amber-700 font-medium text-sm md:text-base"
              >
                Explore
              </button>
            </div>
            {isLoading ? (
              <p className="text-gray-600 text-center text-sm md:text-base">Loading destinations...</p>
            ) : recommendedDestinations.length === 0 ? (
              <p className="text-gray-600 text-center text-sm md:text-base">No recommendations available.</p>
            ) : (
              <div className="space-y-4">
                {recommendedDestinations.map((destination) => (
                  <div
                    key={destination.id}
                    className="flex items-center space-x-4 p-3 md:p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100"
                  >
                    <div className="text-2xl md:text-3xl">{destination.image}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 text-sm md:text-base">{destination.name}</h3>
                      <div className="flex items-center space-x-4 text-xs md:text-sm text-gray-600">
                        <span>👥 {destination.travelers}</span>
                        <span>⭐ {destination.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/user/destinations/${destination.id}`)}
                      className="px-3 py-1 bg-amber-500 text-white rounded-lg text-xs md:text-sm hover:bg-amber-600 transition-colors"
                    >
                      Explore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="bg-gradient-to-r from-emerald-500 to-green-500 rounded-2xl p-4 md:p-6 text-white shadow-lg"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg md:text-xl font-bold mb-2">Start Planning Your Next Trip</h3>
            <p className="text-emerald-100 text-sm md:text-base">
              Discover new destinations and create unforgettable memories
            </p>
          </div>
          <div className="flex items-center space-x-4 text-2xl md:text-3xl opacity-20">
            <span>🌎</span>
            <span>🏕️</span>
            <span>📸</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default UserDashboardOverview;