import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Calendar, MapPin, Download, X, Star } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BookingHistory = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [feedback, setFeedback] = useState({ rating: 0, comment: "" });
  const [feedbackError, setFeedbackError] = useState("");
  const statuses = ["All", "Upcoming", "Completed", "Cancelled"];

  // Get user ID from sessionStorage
  const userData = JSON.parse(sessionStorage.getItem("user"));
  const userId = userData?.user?.id;

  // Fetch bookings on mount if user is logged in
  useEffect(() => {
    if (!userId) {
      setError("Please log in to view your booking history.");
      setIsLoading(false);
      return;
    }

    const fetchBookings = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await axios.get(
          `http://localhost:8080/api/user/bookings/${userId}`
        );
        const fetchedBookings = response.data.bookings.map((booking) => ({
          id: booking.id,
          hotel: booking.hotel.name,
          hotelId: booking.hotel.id, // Added for feedback submission
          city: booking.hotel.city.name,
          checkIn: booking.checkInDate,
          checkOut: booking.checkOutDate,
          amount: booking.totalPrice
            ? `$${booking.totalPrice.toFixed(2)}`
            : "N/A",
          status: determineStatus(booking.checkInDate, booking.checkOutDate),
          rating: booking.feedback?.rating || null, // Updated to include existing feedback
        }));
        setBookings(fetchedBookings);
      } catch (error) {
        setError(error.response?.data?.error || "Failed to fetch bookings.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookings();
  }, [userId]);

  // Determine booking status based on dates
  const determineStatus = (checkInDate, checkOutDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkOut < today) return "Completed";
    if (checkIn > today) return "Upcoming";
    if (checkIn <= today && checkOut >= today) return "Upcoming";
    return "Cancelled";
  };

  // Handle feedback submission
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedback.rating || feedback.rating < 1 || feedback.rating > 5) {
      setFeedbackError("Please select a rating between 1 and 5.");
      return;
    }
    if (!feedback.comment.trim()) {
      setFeedbackError("Please enter a comment.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:8080/api/user/feedback", {
        userId,
        hotelId: selectedBooking.hotelId,
        rating: feedback.rating,
        comment: feedback.comment,
      });

      // Update bookings with new feedback
      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === selectedBooking.id
            ? { ...booking, rating: feedback.rating }
            : booking
        )
      );
      setShowFeedbackModal(false);
      setFeedback({ rating: 0, comment: "" });
      setFeedbackError("");
      alert(response.data.message);
    } catch (error) {
      setFeedbackError(
        error.response?.data?.error || "Failed to submit feedback."
      );
    }
  };

  // Open feedback modal
  const openFeedbackModal = (booking) => {
    setSelectedBooking(booking);
    setFeedback({ rating: 0, comment: "" });
    setFeedbackError("");
    setShowFeedbackModal(true);
  };

  // Handle rating selection
  const handleRatingChange = (rating) => {
    setFeedback((prev) => ({ ...prev, rating }));
  };

  const filteredBookings = bookings.filter(
    (booking) =>
      (statusFilter === "All" || booking.status === statusFilter) &&
      (booking.hotel.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.city.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "Upcoming":
        return "bg-blue-100 text-blue-800";
      case "Cancelled":
        return "bg-rose-100 text-rose-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full -ml-24 -mt-24 opacity-40"></div>
      <div className="absolute bottom-4 right-4 text-5xl opacity-10">📅</div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">
              Booking History
            </h2>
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
            {!userId && (
              <button
                onClick={() => navigate("/login")}
                className="ml-2 text-blue-600 hover:underline"
              >
                Log in
              </button>
            )}
          </motion.p>
        )}

        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-600 mt-2">Loading bookings...</p>
          </div>
        ) : filteredBookings.length === 0 && !error ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-6xl mb-4 opacity-20">📅</div>
            <p>No bookings found matching your criteria.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div
                key={booking.id}
                className="p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border border-blue-100 group hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl">
                      {booking.city === "Tirupathi" && "🛕"}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {booking.hotel}
                      </h3>
                      <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4" />
                          <span>{booking.city}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {booking.checkIn} to {booking.checkOut}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-800 mb-2">
                      {booking.amount}
                    </div>
                    <div className="flex items-center space-x-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                      {booking.rating && (
                        <span className="flex items-center space-x-1 text-amber-600">
                          <Star className="w-4 h-4" />
                          <span>{booking.rating}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

               
                  <div className="mt-4 pt-4 border-t border-blue-200">
                    <button
                      onClick={() => openFeedbackModal(booking)}
                      className="px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors duration-300 text-sm"
                    >
                      Add Review
                    </button>
                  </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-lg font-bold mb-4">
              Submit Feedback for {selectedBooking?.hotel}
            </h3>
            {feedbackError && (
              <p className="text-sm text-rose-600 mb-4">{feedbackError}</p>
            )}
            <form onSubmit={handleFeedbackSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 cursor-pointer ${
                        star <= feedback.rating
                          ? "text-amber-500 fill-amber-500"
                          : "text-gray-300"
                      }`}
                      onClick={() => handleRatingChange(star)}
                    />
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment
                </label>
                <textarea
                  value={feedback.comment}
                  onChange={(e) =>
                    setFeedback((prev) => ({
                      ...prev,
                      comment: e.target.value,
                    }))
                  }
                  className="w-full p-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="4"
                  placeholder="Share your experience..."
                ></textarea>
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowFeedbackModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600"
                >
                  Submit
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default BookingHistory;