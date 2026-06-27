import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, MapPin, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const AddCity = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [cities, setCities] = useState([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState("");
  const navigate = useNavigate();

  // Fetch available cities
  const fetchCities = async () => {
    setCitiesLoading(true);
    setCitiesError("");
    try {
      const response = await axios.get("http://localhost:8080/api/user/cities");
      console.log("Cities API Response:", response.data); // Debugging
      setCities(response.data.cities || []);
    } catch (error) {
      console.error("Cities Fetch Error:", error);
      setCitiesError(
        error.response?.data?.error ||
        error.response?.status === 401
          ? "Unauthorized: Please log in to fetch cities."
          : "Failed to fetch cities. Please check the backend server."
      );
    } finally {
      setCitiesLoading(false);
    }
  };

  // Fetch cities on mount
  useEffect(() => {
    fetchCities();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "City name is required";
    if (!formData.description.trim())
      newErrors.description = "Description is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (errors.api) {
      setErrors((prev) => ({ ...prev, api: "" }));
    }
    if (successMessage) {
      setSuccessMessage("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      setSuccessMessage("");
      try {
        // Optional: Add Authorization header if required
        const token = localStorage.getItem("adminToken"); // Adjust based on your auth mechanism
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

        await axios.post(
          "http://localhost:8080/api/admin/city",
          {
            name: formData.name.trim(),
            description: formData.description.trim(),
          },
          config
        );
        setSuccessMessage("City added successfully!");
        // Reset form
        setFormData({ name: "", description: "" });
        setErrors({});
        // Refetch cities to update the list
        await fetchCities();
      } catch (error) {
        console.error("City Add Error:", error);
        setErrors({
          ...errors,
          api:
            error.response?.data?.error ||
            error.response?.status === 401
              ? "Unauthorized: Please log in as admin."
              : "Failed to add city. Please try again.",
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleCancel = () => {
    navigate("/admin-dashboard");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 md:p-6 max-w-3xl mx-auto"
    >
      {/* Background Travel Icons */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-amber-100 to-orange-100 rounded-full -mr-32 -mt-32 opacity-30"></div>
      <div className="absolute bottom-0 left-0 text-6xl opacity-10 -mb-4 -ml-4">🏙️</div>
      <div className="absolute top-1/2 right-8 text-4xl opacity-10 transform -translate-y-1/2">🗺️</div>

      <div className="relative z-10">
        <div className="flex items-center space-x-3 mb-4 md:mb-6">
          <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
            <MapPin className="w-5 h-5 md:w-6 md:h-6 text-white" />
          </div>
          <h2 className="text-lg md:text-2xl font-bold text-gray-800">Add New City</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Success Message */}
          {successMessage && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="text-sm text-green-600 flex items-center space-x-1"
            >
              <span>✅</span>
              <span>{successMessage}</span>
            </motion.p>
          )}

          {/* API Error */}
          {errors.api && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="text-sm text-rose-600 flex items-center space-x-1"
            >
              <X className="w-4 h-4" />
              <span>{errors.api}</span>
            </motion.p>
          )}

          {/* Cities List */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Existing Cities
            </label>
            {citiesLoading ? (
              <p className="text-sm text-gray-600">Loading cities...</p>
            ) : citiesError ? (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="text-sm text-rose-600 flex items-center space-x-1"
              >
                <X className="w-4 h-4" />
                <span>{citiesError}</span>
              </motion.p>
            ) : cities.length === 0 ? (
              <p className="text-sm text-gray-500">No cities available.</p>
            ) : (
              <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-xl p-3 bg-gray-50">
                <ul className="space-y-2">
                  {cities.map((city) => (
                    <li key={city.id} className="text-sm text-gray-700">
                      {city.name} (ID: {city.id})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 text-sm md:text-base ${
                    errors.name
                      ? "border-rose-300 focus:ring-rose-500"
                      : "border-gray-300 focus:ring-amber-500"
                  }`}
                  placeholder="Enter city name"
                  required
                />
              </div>
              {errors.name && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-2 text-sm text-rose-600 flex items-center space-x-1"
                >
                  <X className="w-4 h-4" />
                  <span>{errors.name}</span>
                </motion.p>
              )}
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 text-sm md:text-base ${
                  errors.description
                    ? "border-rose-300 focus:ring-rose-500"
                    : "border-gray-300 focus:ring-amber-500"
                }`}
                placeholder="Describe the city and its attractions..."
                required
              />
              {errors.description && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-2 text-sm text-rose-600 flex items-center space-x-1"
                >
                  <X className="w-4 h-4" />
                  <span>{errors.description}</span>
                </motion.p>
              )}
            </div>
          </div>

          <div className="flex space-x-4 pt-6">
            <motion.button
              type="button"
              onClick={handleCancel}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 text-sm md:text-base"
            >
              Cancel
            </motion.button>
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 shadow-lg flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Adding City...</span>
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  <span>Add City</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default AddCity;