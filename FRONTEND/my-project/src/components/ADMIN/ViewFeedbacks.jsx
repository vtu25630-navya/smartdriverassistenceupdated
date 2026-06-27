import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Search, Filter, Download, Star, X } from 'lucide-react';
import axios from 'axios';

const ViewFeedbacks = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch feedbacks on mount
  useEffect(() => {
    const fetchFeedbacks = async () => {
      setIsLoading(true);
      setError('');
      try {
        // Optional: Add Authorization header if required
        const token = localStorage.getItem('adminToken'); // Adjust based on your auth mechanism
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

        const response = await axios.get('http://localhost:8080/api/admin/feedback', config);
        
        // Log response for debugging
        console.log('Feedback API Response:', response.data);

        // Map API response to match UI structure
        const mappedFeedbacks = (response.data.feedbacks || []).map(feedback => ({
          id: feedback.id,
          user: feedback.user?.username || 'Unknown',
          email: feedback.user?.email || 'N/A',
          rating: feedback.rating || 0,
          comment: feedback.comment || 'No comment provided',
          date: feedback.feedbackDate ? new Date(feedback.feedbackDate).toLocaleDateString() : 'Unknown',
          city: feedback.city?.name || 'Unknown',
          status: feedback.rating >= 4 ? 'Positive' : feedback.rating === 3 ? 'Neutral' : 'Negative' // Derived status
        }));
        setFeedbacks(mappedFeedbacks);
      } catch (error) {
        console.error('Feedback Fetch Error:', error);
        setError(
          error.response?.data?.error || 
          error.response?.status === 401 ? 'Unauthorized: Please log in as admin.' :
          'Failed to fetch feedbacks. Please check the backend server.'
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchFeedbacks();
  }, []);

  // Filter feedbacks by user, email, or comment
  const filteredFeedbacks = feedbacks.filter(feedback =>
    feedback.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    feedback.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    feedback.comment.toLowerCase().includes(searchTerm.toLowerCase()) ||
    feedback.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle export functionality (placeholder)
  const handleExport = () => {
    const csvContent = [
      ['ID', 'User', 'Email', 'City', 'Rating', 'Comment', 'Date', 'Status'],
      ...filteredFeedbacks.map(f => [
        f.id,
        f.user,
        f.email,
        f.city,
        f.rating,
        `"${f.comment.replace(/"/g, '""')}"`,
        f.date,
        f.status
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'feedbacks.csv';
    link.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 md:p-6 max-w-7xl mx-auto"
    >
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
            <MessageSquare className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </div>
          <h2 className="text-lg md:text-2xl font-bold text-gray-800">View Feedbacks</h2>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center space-x-2 px-3 py-2 md:px-4 md:py-2 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 text-sm md:text-base"
        >
          <Download className="w-4 h-4 md:w-5 md:h-5" />
          <span>Export</span>
        </button>
      </div>

      {error && (
        <motion.p 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-sm text-rose-600 flex items-center space-x-1 mb-4"
        >
          <X className="w-4 h-4" />
          <span>{error}</span>
        </motion.p>
      )}

      <div className="flex items-center space-x-4 mb-4 md:mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
            <input
              type="text"
              placeholder="Search by user, email, comment, or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 md:py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300 text-sm md:text-base"
            />
          </div>
        </div>
        <button className="flex items-center space-x-2 px-3 py-2 md:px-4 md:py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 text-sm md:text-base">
          <Filter className="w-4 h-4 md:w-5 md:h-5" />
          <span>Filter</span>
        </button>
      </div>

      {/* Feedbacks List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600 mt-2 text-sm md:text-base">Loading feedbacks...</p>
        </div>
      ) : filteredFeedbacks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <MessageSquare className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-sm md:text-base">No feedbacks found matching your search.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFeedbacks.map((feedback) => (
            <div
              key={feedback.id}
              className={`p-3 md:p-4 rounded-xl border ${
                feedback.status === 'Positive' ? 'bg-green-50 border-green-200' :
                feedback.status === 'Neutral' ? 'bg-amber-50 border-amber-200' :
                'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800 text-sm md:text-base">{feedback.user}</h3>
                  <p className="text-xs md:text-sm text-gray-600">{feedback.email}</p>
                </div>
                <div className="flex items-center space-x-3">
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
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    feedback.status === 'Positive' ? 'bg-green-100 text-green-800' :
                    feedback.status === 'Neutral' ? 'bg-amber-100 text-amber-800' :
                    'bg-rose-100 text-rose-800'
                  }`}>
                    {feedback.status}
                  </span>
                </div>
              </div>
              
              <p className="text-gray-600 text-xs md:text-sm mb-3 line-clamp-3">{feedback.comment}</p>
              
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">{feedback.date}</p>
                {/* Uncomment to enable action buttons
                <div className="flex items-center space-x-2">
                  <button className="px-3 py-1 text-xs bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors duration-300">
                    Reply
                  </button>
                  <button className="px-3 py-1 text-xs bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors duration-300">
                    Mark Read
                  </button>
                </div>
                */}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default ViewFeedbacks;