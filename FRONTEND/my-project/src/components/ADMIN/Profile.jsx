import React from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, Settings } from 'lucide-react';

const Profile = ({ user }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center">
        {/* Profile Avatar */}
        <div className="relative inline-block mb-6">
          <div className="w-32 h-32 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-4xl mx-auto">
            {user.name.charAt(0)}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-2 border-4 border-white">
            <Shield className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* User Info */}
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{user.name}</h1>
        <p className="text-gray-600 mb-4">{user.role}</p>
        
        {/* Status Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm font-medium mb-6">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span>Active Administrator</span>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-md mx-auto">
          <div className="flex items-center justify-center space-x-3 p-4 bg-gray-50 rounded-xl">
            <Mail className="w-5 h-5 text-gray-400" />
            <span className="text-gray-700">{user.email}</span>
          </div>
          <div className="flex items-center justify-center space-x-3 p-4 bg-gray-50 rounded-xl">
            <Calendar className="w-5 h-5 text-gray-400" />
            <span className="text-gray-700">Since Jan 2024</span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 text-center shadow-lg border border-gray-100">
          <div className="text-2xl font-bold text-amber-600 mb-1">156</div>
          <div className="text-sm text-gray-600">Cities</div>
        </div>
        <div className="bg-white rounded-xl p-4 text-center shadow-lg border border-gray-100">
          <div className="text-2xl font-bold text-blue-600 mb-1">2.8K</div>
          <div className="text-sm text-gray-600">Places</div>
        </div>
        <div className="bg-white rounded-xl p-4 text-center shadow-lg border border-gray-100">
          <div className="text-2xl font-bold text-green-600 mb-1">1.2K</div>
          <div className="text-sm text-gray-600">Hotels</div>
        </div>
        <div className="bg-white rounded-xl p-4 text-center shadow-lg border border-gray-100">
          <div className="text-2xl font-bold text-purple-600 mb-1">8.7K</div>
          <div className="text-sm text-gray-600">Bookings</div>
        </div>
      </div>

      {/* Admin Note */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
        <div className="flex items-center justify-center space-x-3 mb-3">
          <Settings className="w-6 h-6 text-amber-600" />
          <h3 className="text-lg font-semibold text-amber-800">Administrator Account</h3>
        </div>
        <p className="text-amber-700">
          You have full access to manage all platform features including cities, places, hotels, and bookings.
        </p>
      </div>
    </motion.div>
  );
};

export default Profile;