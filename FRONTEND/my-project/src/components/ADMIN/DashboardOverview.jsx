import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  MapPin, 
  Hotel, 
  Star, 
  DollarSign,
  Calendar,
  Compass,
  X
} from 'lucide-react';
import axios from 'axios';

const DashboardOverview = () => {
  const [stats, setStats] = useState([
    { label: 'Total Users', value: '0', icon: <Users className="w-6 h-6" />, change: '+0%', color: 'text-blue-600', bgColor: 'from-blue-500 to-cyan-500' },
    { label: 'Cities', value: '0', icon: <MapPin className="w-6 h-6" />, change: '+0%', color: 'text-emerald-600', bgColor: 'from-emerald-500 to-green-500' },
    { label: 'Hotels', value: '0', icon: <Hotel className="w-6 h-6" />, change: '+0%', color: 'text-amber-600', bgColor: 'from-amber-500 to-orange-500' },
    { label: 'Bookings', value: '0', icon: <Calendar className="w-6 h-6" />, change: '+0%', color: 'text-purple-600', bgColor: 'from-purple-500 to-pink-500' },
    { label: 'Revenue', value: '$0', icon: <DollarSign className="w-6 h-6" />, change: '+0%', color: 'text-green-600', bgColor: 'from-green-500 to-emerald-500' },
    { label: 'Rating', value: '0.0/5', icon: <Star className="w-6 h-6" />, change: '+0.0', color: 'text-rose-600', bgColor: 'from-rose-500 to-pink-500' }
  ]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentFeedbacks, setRecentFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError('');
      try {
        // Fetch users (assuming an endpoint exists; adjust if needed)
        const usersResponse = await axios.get('http://localhost:8080/api/admin/users').catch(() => ({ data: { users: [] } }));
        const totalUsers = usersResponse.data.users?.length || 0;

        // Fetch cities
        const citiesResponse = await axios.get('http://localhost:8080/api/user/cities');
        const cities = citiesResponse.data.cities || [];

        // Fetch hotels
        const hotelsResponse = await axios.get('http://localhost:8080/api/admin/hotels');
        const hotels = hotelsResponse.data.hotels || [];

        // Fetch bookings
        const bookingsResponse = await axios.get('http://localhost:8080/api/admin/bookings');
        const bookings = bookingsResponse.data.bookings?.slice(0, 4).map(booking => ({
          id: booking.id,
          user: booking.user?.username || 'Unknown',
          hotel: booking.hotel?.name || 'Unknown',
          date: new Date(booking.bookingDate).toLocaleDateString(),
          amount: booking.totalPrice ? `$${parseFloat(booking.totalPrice).toFixed(2)}` : '$0.00',
          status: booking.checkOutDate > new Date() ? 'Confirmed' : 'Completed',
          location: booking.hotel?.city?.name?.includes('Tirupathi') ? '🏔️' : '🏙️'
        })) || [];

        // Fetch feedback
        const feedbackResponse = await axios.get('http://localhost:8080/api/admin/feedback');
        const feedbacks = feedbackResponse.data.feedbacks?.slice(0, 3).map(feedback => ({
          id: feedback.id,
          user: feedback.user?.username || 'Unknown',
          rating: feedback.rating || 0,
          comment: feedback.comment || 'No comment',
          date: feedback.feedbackDate ? new Date(feedback.feedbackDate).toLocaleDateString() : 'Unknown',
          avatar: feedback.rating >= 4 ? '🚗' : feedback.rating === 3 ? '🗺️' : '🏨'
        })) || [];

        // Calculate revenue
        const totalRevenue = bookings.reduce((sum, booking) => sum + (parseFloat(booking.totalPrice) || 0), 0).toFixed(2);

        // Calculate average rating
        const averageRating = feedbacks.length > 0 
          ? (feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbacks.length).toFixed(1)
          : '0.0';

        // Update stats
        setStats([
          { label: 'Total Users', value: totalUsers.toString(), icon: <Users className="w-6 h-6" />, change: '+0%', color: 'text-blue-600', bgColor: 'from-blue-500 to-cyan-500' },
          { label: 'Cities', value: cities.length.toString(), icon: <MapPin className="w-6 h-6" />, change: '+0%', color: 'text-emerald-600', bgColor: 'from-emerald-500 to-green-500' },
          { label: 'Hotels', value: hotels.length.toString(), icon: <Hotel className="w-6 h-6" />, change: '+0%', color: 'text-amber-600', bgColor: 'from-amber-500 to-orange-500' },
          { label: 'Bookings', value: bookings.length.toString(), icon: <Calendar className="w-6 h-6" />, change: '+0%', color: 'text-purple-600', bgColor: 'from-purple-500 to-pink-500' },
          { label: 'Revenue', value: `$${totalRevenue}`, icon: <DollarSign className="w-6 h-6" />, change: '+0%', color: 'text-green-600', bgColor: 'from-green-500 to-emerald-500' },
          { label: 'Rating', value: `${averageRating}/5`, icon: <Star className="w-6 h-6" />, change: '+0.0', color: 'text-rose-600', bgColor: 'from-rose-500 to-pink-500' }
        ]);

        setRecentBookings(bookings);
        setRecentFeedbacks(feedbacks);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch dashboard data. Please check the backend server.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white shadow-lg overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20viewBox%3D%220%200%2020%2020%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.1%22%20fill-rule%3D%22evenodd%22%3E%3Ccircle%20cx%3D%223%22%20cy%3D%223%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%2213%22%20cy%3D%2213%22%20r%3D%223%22/%3E%3C/g%3E%3C/svg%3E')]"></div>
        <div className="absolute top-4 right-4 text-4xl opacity-20">🗺️</div>
        <div className="absolute bottom-4 left-4 text-3xl opacity-20">🏔️</div>
        <div className="relative z-10">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Welcome back, Admin! 👋</h1>
          <p className="text-amber-100 text-sm md:text-base">Here's what's happening with your tourism platform today.</p>
        </div>
      </motion.div>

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

      {/* Stats Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading dashboard data...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100 relative overflow-hidden group hover:shadow-xl transition-all duration-300"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgColor} opacity-5 group-hover:opacity-10 transition-opacity duration-300`}></div>
              <div className="absolute top-2 right-2 text-2xl opacity-10">
                {stat.label === 'Total Users' && '👥'}
                {stat.label === 'Cities' && '🏙️'}
                {stat.label === 'Hotels' && '🏨'}
                {stat.label === 'Bookings' && '📅'}
                {stat.label === 'Revenue' && '💰'}
                {stat.label === 'Rating' && '⭐'}
              </div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.bgColor} text-white shadow-lg`}>
                    {stat.icon}
                  </div>
                  <div className={`text-sm font-semibold ${
                    stat.change.startsWith('+') && stat.change !== '+0%' ? 'text-green-600' : 'text-gray-600'
                  }`}>
                    {stat.change}
                  </div>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                <p className="text-gray-600 text-sm">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Recent Activity */}
      {!isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Recent Bookings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-orange-100 rounded-full -mr-16 -mt-16 opacity-50"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-amber-100 rounded-xl">
                    <Calendar className="w-5 h-5 md:w-6 md:h-6 text-amber-600" />
                  </div>
                  <h2 className="text-lg md:text-xl font-bold text-gray-800">Recent Bookings</h2>
                </div>
                <button className="text-amber-600 hover:text-amber-700 font-medium text-sm">View All</button>
              </div>
              <div className="space-y-3">
                {recentBookings.length === 0 ? (
                  <p className="text-gray-500 text-center text-sm">No recent bookings available.</p>
                ) : (
                  recentBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100">
                      <div className="flex items-center space-x-3">
                        <div className="text-xl md:text-2xl">{booking.location}</div>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm md:text-base">{booking.user}</p>
                          <p className="text-xs md:text-sm text-gray-600">{booking.hotel}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-800 text-sm md:text-base">{booking.amount}</p>
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                          booking.status === 'Confirmed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>

          {/* Recent Feedbacks */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl p-4 md:p-6 shadow-lg border border-gray-100 relative overflow-hidden"
          >
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-rose-100 to-pink-100 rounded-full -ml-16 -mb-16 opacity-50"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-rose-100 rounded-xl">
                    <Compass className="w-5 h-5 md:w-6 md:h-6 text-rose-600" />
                  </div>
                  <h2 className="text-lg md:text-xl font-bold text-gray-800">Recent Feedbacks</h2>
                </div>
                <button className="text-rose-600 hover:text-rose-700 font-medium text-sm">View All</button>
              </div>
              <div className="space-y-3">
                {recentFeedbacks.length === 0 ? (
                  <p className="text-gray-500 text-center text-sm">No recent feedbacks available.</p>
                ) : (
                  recentFeedbacks.map((feedback) => (
                    <div key={feedback.id} className="p-3 bg-gradient-to-r from-rose-50 to-pink-50 rounded-xl border border-rose-100">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="text-xl md:text-2xl">{feedback.avatar}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-gray-800 text-sm md:text-base">{feedback.user}</p>
                            <div className="flex items-center space-x-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 md:w-4 md:h-4 ${
                                    i < feedback.rating
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'fill-gray-300 text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-600 text-xs md:text-sm mb-2 line-clamp-2">{feedback.comment}</p>
                      <p className="text-xs text-gray-500">{feedback.date}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl p-4 md:p-6 text-white shadow-lg"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg md:text-xl font-bold mb-2">Quick Actions</h3>
            <p className="text-cyan-100 text-sm">Manage your platform efficiently</p>
          </div>
          <div className="flex items-center space-x-4 text-2xl md:text-3xl opacity-20">
            <span>🚀</span>
            <span>⚡</span>
            <span>🎯</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardOverview;