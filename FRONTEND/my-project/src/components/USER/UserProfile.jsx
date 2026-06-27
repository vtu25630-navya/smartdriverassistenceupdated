import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Star, Edit, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const UserProfile = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');

  // Get user data from sessionStorage
  const userData = JSON.parse(sessionStorage.getItem('user'));
  const initialUser = userData?.user || null;

  // Redirect to login if no user data
  if (!initialUser) {
    navigate('/login');
    return null;
  }

  const [user, setUser] = useState({
    id: initialUser.id,
    username: initialUser.username,
    email: initialUser.email,
  });
  const [formData, setFormData] = useState({
    username: initialUser.username,
    email: initialUser.email,
    password: '', // Optional for updates
  });

  // Static data (replace with API calls if available)
  const userStats = [
    { label: 'Trips Completed', value: '8', icon: '✈️' },
    { label: 'Cities Visited', value: '12', icon: '🏙️' },
    { label: 'Hotels Stayed', value: '6', icon: '🏨' },
    { label: 'Total Reviews', value: '15', icon: '⭐' },
  ];

  const recentAchievements = [
    { id: 1, name: 'World Explorer', description: 'Visited 10+ cities', icon: '🌍', progress: 100 },
    { id: 2, name: 'Hotel Connoisseur', description: 'Stayed at 5+ hotels', icon: '🏨', progress: 100 },
    { id: 3, name: 'Review Master', description: 'Written 10+ reviews', icon: '📝', progress: 100 },
    { id: 4, name: 'Adventure Seeker', description: 'Complete 15 trips', icon: '🏕️', progress: 60 },
  ];

  const recentActivity = [
    { id: 1, title: 'Booked hotel in Paris', details: 'Grand Plaza Hotel • 2 days ago', icon: '🏛️', bg: 'bg-blue-50' },
    { id: 2, title: 'Rated your stay in Tokyo', details: 'Sakura Inn • 1 week ago', icon: '⭐', bg: 'bg-green-50' },
    { id: 3, title: 'Explored places in Bali', details: '12 places visited • 2 weeks ago', icon: '🗺️', bg: 'bg-amber-50' },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError(''); // Clear error on input change
  };

  const handleSubmit = async () => {
    if (!formData.username || !formData.email) {
      setError('Username and email are required.');
      return;
    }
    try {
      const response = await axios.put(
        `http://localhost:8080/api/user/update-profile/${user.id}`,
        {
          username: formData.username,
          email: formData.email,
          password: formData.password || undefined, // Send password only if provided
        }
      );
      const updatedUser = response.data.user || {
        id: user.id,
        username: formData.username,
        email: formData.email,
      };
      setUser(updatedUser);
      // Update sessionStorage
      sessionStorage.setItem('user', JSON.stringify({ ...userData, user: updatedUser }));
      setIsEditing(false);
      setError('');
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    }
  };

  const handleCancel = () => {
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
    });
    setIsEditing(false);
    setError('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6 p-4"
    >
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
              isEditing ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            {isEditing ? (
              <>
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Edit className="w-4 h-4" />
                <span>Edit Profile</span>
              </>
            )}
          </button>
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

        <div className="flex items-center space-x-6">
          <div className="relative">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-3xl">
              {user.username.charAt(0)}
            </div>
            {isEditing ? (
              <button className="absolute -bottom-2 -right-2 bg-blue-500 rounded-full p-2 border-4 border-white hover:bg-blue-600 transition-colors">
                <Edit className="w-4 h-4 text-white" />
              </button>
            ) : (
              <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-2 border-4 border-white">
                <div className="w-4 h-4 bg-white rounded-full"></div>
              </div>
            )}
          </div>

          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 ${
                        !formData.username ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    />
                    {!formData.username && <p className="text-red-500 text-xs mt-1">Username is required</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50 ${
                          !formData.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        required
                      />
                      {!formData.email && <p className="text-red-500 text-xs mt-1">Email is required</p>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password (Optional)</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 bg-gray-50"
                      placeholder="Enter new password"
                    />
                  </div>
                </div>
                <div className="flex space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 px-6 py-3 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">{user.username}</h1>
                <div className="flex items-center space-x-4 mb-3">
                  <span className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    <User className="w-4 h-4" />
                    <span>Traveler</span>
                  </span>
                  <span className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
                    <Star className="w-4 h-4" />
                    <span>Standard</span>
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span>{user.email}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {userStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 text-center shadow-lg border border-gray-100"
          >
            <div className="text-3xl mb-2">{stat.icon}</div>
            <div className="text-2xl font-bold text-gray-800 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-6">Your Achievements</h2>
          <div className="space-y-4">
            {recentAchievements.map((achievement) => (
              <div key={achievement.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                <div className="text-2xl">{achievement.icon}</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{achievement.name}</h3>
                  <p className="text-sm text-gray-600">{achievement.description}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${achievement.progress}%` }}
                    ></div>
                  </div>
                </div>
                {achievement.progress === 100 && (
                  <div className="text-2xl">🏆</div>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className={`flex items-center space-x-4 p-4 ${activity.bg} rounded-xl`}>
                <div className="text-2xl">{activity.icon}</div>
                <div>
                  <p className="font-semibold text-gray-800">{activity.title}</p>
                  <p className="text-sm text-gray-600">{activity.details}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl p-6 text-white"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">Ready for your next adventure?</h3>
            <p className="text-blue-100">Continue exploring amazing destinations around the world</p>
          </div>
          <div className="flex items-center space-x-4 text-3xl opacity-20">
            <span>🌎</span>
            <span>✈️</span>
            <span>🏕️</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default UserProfile;
