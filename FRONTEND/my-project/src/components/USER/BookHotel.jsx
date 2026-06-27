import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Hotel, Calendar, Users, ArrowLeft, CheckCircle, X } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// TypeScript interface (uncomment for TypeScript)
// interface Hotel {
//   id: number;
//   name: string;
//   price: number;
//   city: string;
// }

const BookHotel = ({ selectedHotel, setActiveSection }) => {
  const navigate = useNavigate();
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [guests, setGuests] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [user, setUser] = useState(null);

  // Fetch user data from sessionStorage
  useEffect(() => {
    const storedUser = JSON.parse(sessionStorage.getItem('user'));
    if (storedUser?.user?.id) {
      setUser(storedUser.user);
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // Calculate total price based on nights
  const calculateTotal = () => {
    if (!checkInDate || !checkOutDate || !selectedHotel) return 0;
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    return selectedHotel.price * nights;
  };

  // Format date to LocalDateTime (YYYY-MM-DDTHH:MM:SS)
  const formatToLocalDateTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T00:00:00`;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    if (!checkInDate || !checkOutDate || guests < 1) {
      setError('Please fill in all fields and ensure guests is at least 1.');
      setIsLoading(false);
      return;
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      setError('Check-in date cannot be in the past.');
      setIsLoading(false);
      return;
    }

    if (checkOut <= checkIn) {
      setError('Check-out date must be after check-in date.');
      setIsLoading(false);
      return;
    }

    try {
      const totalPrice = calculateTotal();
      const response = await axios.post('http://localhost:8080/api/user/book-hotel', {
        user: { id: parseInt(user.id) },
        hotel: { id: parseInt(selectedHotel.id) },
        bookingDate: formatToLocalDateTime(new Date()), // Current date with time
        checkInDate: formatToLocalDateTime(checkInDate),
        checkOutDate: formatToLocalDateTime(checkOutDate),
        totalPrice: totalPrice,
        guests: parseInt(guests),
      });

      setSuccess(`Booking confirmed successfully! Booking ID: ${response.data.booking?.id || 'N/A'}`);
      setTimeout(() => {
        setActiveSection('booking-history');
      }, 2000);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to book hotel. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!selectedHotel || !user) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative overflow-hidden max-w-3xl mx-auto"
    >
      <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full -ml-24 -mt-24 opacity-40"></div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setActiveSection('view-hotels')}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-300"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
              <Hotel className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Book {selectedHotel.name}</h2>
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
          </motion.p>
        )}

        {success && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-green-600 flex items-center space-x-1 mb-4"
          >
            <CheckCircle className="w-4 h-4" />
            <span>{success}</span>
          </motion.p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="check-in">
                Check-In Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="date"
                  id="check-in"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300"
                  aria-label="Check-in date"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="check-out">
                Check-Out Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="date"
                  id="check-out"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300"
                  aria-label="Check-out date"
                  required
                />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="guests">
              Number of Guests
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                id="guests"
                value={guests}
                onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
                min="1"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all duration-300"
                aria-label="Number of guests"
                required
              />
            </div>
          </div>
          <div className="bg-amber-50 p-4 rounded-xl">
            <h3 className="text-lg font-semibold text-gray-800">Booking Summary</h3>
            <p className="text-gray-600 mt-2">Hotel: {selectedHotel.name}</p>
            <p className="text-gray-600">City: {selectedHotel.city}</p>
            <p className="text-gray-600">Price per Night: ${selectedHotel.price}</p>
            {checkInDate && checkOutDate && (
              <p className="text-gray-600">
                Total Price: ${calculateTotal()} for{' '}
                {Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24))} nights
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 font-medium ${
              isLoading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            aria-label="Confirm booking"
          >
            {isLoading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </motion.div>
  );
};

export default BookHotel;