import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hotel, Plus, Search, Filter, Edit, Trash2, X, Globe } from 'lucide-react';
import axios from 'axios';

const ManageHotels = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [hotels, setHotels] = useState([]);
  const [cities, setCities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [error, setError] = useState('');
  const [citiesError, setCitiesError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    expectedPrice: '',
    googleMapsLink: '',
    cityId: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch hotels and cities
  const fetchHotels = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axios.get('http://localhost:8080/api/admin/hotels');
      console.log('Fetched Hotels:', response.data);
      const fetchedHotels = response.data.hotels || [];
      // Validate hotel IDs
      const ids = fetchedHotels.map(h => h.id);
      const uniqueIds = new Set(ids);
      if (ids.length !== uniqueIds.size) {
        console.warn('Duplicate hotel IDs detected:', ids);
      }
      if (fetchedHotels.some(h => !h.id)) {
        console.warn('Hotels with missing IDs:', fetchedHotels.filter(h => !h.id));
      }
      setHotels(fetchedHotels.filter(h => h.id));
    } catch (error) {
      console.error('Hotels Fetch Error:', error);
      setError(
        error.response?.data?.error ||
        error.response?.status === 401
          ? 'Unauthorized: Please log in as admin.'
          : 'Failed to fetch hotels. Please check the backend server.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCities = async () => {
    setCitiesLoading(true);
    setCitiesError('');
    try {
      const response = await axios.get('http://localhost:8080/api/user/cities');
      console.log('Fetched Cities:', response.data);
      setCities(response.data.cities || []);
    } catch (error) {
      console.error('Cities Fetch Error:', error);
      setCitiesError(
        error.response?.data?.error || 'Failed to fetch cities. Please check the backend server.'
      );
    } finally {
      setCitiesLoading(false);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchHotels();
    fetchCities();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Hotel name is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.expectedPrice || isNaN(formData.expectedPrice) || parseFloat(formData.expectedPrice) <= 0) {
      newErrors.expectedPrice = 'Valid price per night is required';
    }
    if (!formData.cityId) newErrors.cityId = 'Please select a city';
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (formErrors.api) {
      setFormErrors(prev => ({ ...prev, api: '' }));
    }
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const handleAddHotel = () => {
    setModalMode('add');
    setFormData({ name: '', description: '', expectedPrice: '', googleMapsLink: '', cityId: '' });
    setFormErrors({});
    setSuccessMessage('');
    setShowModal(true);
  };

  const handleEditHotel = (hotel) => {
    setModalMode('edit');
    setSelectedHotel(hotel);
    setFormData({
      name: hotel.name || '',
      description: hotel.description || '',
      expectedPrice: hotel.expectedPrice?.toString() || '',
      googleMapsLink: hotel.googleMapsLink || '',
      cityId: hotel.city?.id?.toString() || '',
    });
    setFormErrors({});
    setSuccessMessage('');
    setShowModal(true);
  };

  const handleDeleteHotel = async (hotelId) => {
    if (window.confirm('Are you sure you want to delete this hotel?')) {
      setError('');
      try {
        const token = localStorage.getItem('adminToken');
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        await axios.delete(`http://localhost:8080/api/admin/hotel/${hotelId}`, config);
        setHotels(hotels.filter(hotel => hotel.id !== hotelId));
        setSuccessMessage('Hotel deleted successfully!');
      } catch (error) {
        console.error('Delete Hotel Error:', error);
        setError(
          error.response?.data?.error ||
          error.response?.status === 401
            ? 'Unauthorized: Please log in as admin.'
            : 'Failed to delete hotel.'
        );
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      setSuccessMessage('');
      try {
        const token = localStorage.getItem('adminToken');
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const payload = {
          name: formData.name.trim(),
          description: formData.description.trim(),
          expectedPrice: parseFloat(formData.expectedPrice),
          googleMapsLink: formData.googleMapsLink || null,
          city: { id: parseInt(formData.cityId) },
        };
        if (modalMode === 'add') {
          const response = await axios.post('http://localhost:8080/api/admin/hotel', payload, config);
          console.log('POST Response:', response.data);
          const newHotel = response.data.hotel || response.data;
          if (!newHotel.id) {
            console.warn('Added hotel missing ID:', newHotel);
          }
          // Add city name to the hotel for display
          const city = cities.find(c => c.id === parseInt(formData.cityId));
          setHotels([...hotels, { ...newHotel, city: { id: parseInt(formData.cityId), name: city?.name || 'Unknown' } }]);
          setSuccessMessage('Hotel added successfully!');
        } else {
          await axios.put(`http://localhost:8080/api/admin/hotel/${selectedHotel.id}`, payload, config);
          const city = cities.find(c => c.id === parseInt(formData.cityId));
          setHotels(hotels.map(hotel =>
            hotel.id === selectedHotel.id
              ? { ...hotel, ...payload, city: { id: parseInt(formData.cityId), name: city?.name || 'Unknown' } }
              : hotel
          ));
          setSuccessMessage('Hotel updated successfully!');
        }
        setFormData({ name: '', description: '', expectedPrice: '', googleMapsLink: '', cityId: '' });
        setShowModal(false);
        // Refetch hotels to ensure consistency
        await fetchHotels();
      } catch (error) {
        console.error('Submit Hotel Error:', error);
        setFormErrors({
          api:
            error.response?.data?.error ||
            error.response?.status === 401
              ? 'Unauthorized: Please log in as admin.'
              : `Failed to ${modalMode === 'add' ? 'add' : 'update'} hotel.`,
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  const filteredHotels = hotels.filter(hotel =>
    (hotel.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (hotel.city?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 md:p-6 max-w-7xl mx-auto relative overflow-hidden"
    >
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-48 h-48 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-full -ml-24 -mt-24 opacity-40"></div>
      <div className="absolute bottom-4 right-4 text-5xl opacity-10">🏨</div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
              <Hotel className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <h2 className="text-lg md:text-2xl font-bold text-gray-800">Manage Hotels</h2>
          </div>
          <button
            onClick={handleAddHotel}
            className="flex items-center space-x-2 px-3 py-2 md:px-4 md:py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 text-sm md:text-base"
          >
            <Plus className="w-4 h-4 md:w-5 md:h-5" />
            <span>Add Hotel</span>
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

        {successMessage && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-sm text-green-600 flex items-center space-x-1 mb-4"
          >
            <span>✅</span>
            <span>{successMessage}</span>
          </motion.p>
        )}

        <div className="flex items-center space-x-4 mb-4 md:mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 md:w-5 md:h-5" />
              <input
                type="text"
                placeholder="Search hotels or cities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 md:py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-sm md:text-base"
              />
            </div>
          </div>
          <button className="flex items-center space-x-2 px-3 py-2 md:px-4 md:py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all duration-300 text-sm md:text-base">
            <Filter className="w-4 h-4 md:w-5 md:h-5" />
            <span>Filter</span>
          </button>
        </div>

        {/* Hotels List */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-gray-600 mt-2 text-sm md:text-base">Loading hotels...</p>
          </div>
        ) : filteredHotels.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-6xl mb-4 opacity-20">🏨</div>
            <p className="text-sm md:text-base">No hotels found matching your search.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredHotels.map((hotel, index) => (
              <div
                key={hotel.id || `fallback-${index}`}
                className="flex items-center justify-between p-3 md:p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100 group hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-center space-x-4">
                  <div className="text-2xl md:text-3xl">🏨</div>
                  <div>
                    <h3 className="font-semibold text-gray-800 group-hover:text-blue-700 transition-colors duration-300 text-sm md:text-base">{hotel.name || 'Unnamed Hotel'}</h3>
                    <p className="text-xs md:text-sm text-gray-600">{hotel.city?.name || 'Unknown City'}</p>
                    <p className="text-xs text-gray-500">${hotel.expectedPrice}/night</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEditHotel(hotel)}
                    className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition-colors duration-300"
                  >
                    <Edit className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteHotel(hotel.id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-colors duration-300"
                  >
                    <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Hotel Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              className="bg-white rounded-3xl shadow-2xl p-4 md:p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
                    <Hotel className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-lg md:text-2xl font-bold text-gray-800">{modalMode === 'add' ? 'Add New Hotel' : 'Edit Hotel'}</h2>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors duration-200"
                >
                  <X className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {formErrors.api && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-sm text-rose-600 flex items-center space-x-1"
                  >
                    <X className="w-4 h-4" />
                    <span>{formErrors.api}</span>
                  </motion.p>
                )}

                {successMessage && modalMode !== 'add' && (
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

                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">Hotel Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Hotel className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 text-sm md:text-base ${
                        formErrors.name ? 'border-rose-300 focus:ring-rose-500' : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      placeholder="Enter hotel name"
                    />
                  </div>
                  {formErrors.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-2 text-sm text-rose-600 flex items-center space-x-1"
                    >
                      <X className="w-4 h-4" />
                      <span>{formErrors.name}</span>
                    </motion.p>
                  )}
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    className={`block w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 text-sm md:text-base ${
                      formErrors.description ? 'border-rose-300 focus:ring-rose-500' : 'border-gray-300 focus:ring-blue-500'
                    }`}
                    placeholder="Describe the hotel..."
                  />
                  {formErrors.description && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-2 text-sm text-rose-600 flex items-center space-x-1"
                    >
                      <X className="w-4 h-4" />
                      <span>{formErrors.description}</span>
                    </motion.p>
                  )}
                </div>

                <div>
                  <label htmlFor="expectedPrice" className="block text-sm font-medium text-gray-700 mb-2">Price per Night ($)</label>
                  <input
                    type="number"
                    id="expectedPrice"
                    name="expectedPrice"
                    value={formData.expectedPrice}
                    onChange={handleChange}
                    className={`block w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 text-sm md:text-base ${
                      formErrors.expectedPrice ? 'border-rose-300 focus:ring-rose-500' : 'border-gray-300 focus:ring-blue-500'
                    }`}
                    placeholder="Enter price"
                    min="0"
                    step="0.01"
                  />
                  {formErrors.expectedPrice && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-2 text-sm text-rose-600 flex items-center space-x-1"
                    >
                      <X className="w-4 h-4" />
                      <span>{formErrors.expectedPrice}</span>
                    </motion.p>
                  )}
                </div>

                <div>
                  <label htmlFor="googleMapsLink" className="block text-sm font-medium text-gray-700 mb-2">Google Maps Link</label>
                  <input
                    type="url"
                    id="googleMapsLink"
                    name="googleMapsLink"
                    value={formData.googleMapsLink}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-sm md:text-base"
                    placeholder="https://maps.google.com/..."
                  />
                </div>

                <div>
                  <label htmlFor="cityId" className="block text-sm font-medium text-gray-700 mb-2">City</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      id="cityId"
                      name="cityId"
                      value={formData.cityId}
                      onChange={handleChange}
                      className={`block w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-300 text-sm md:text-base ${
                        formErrors.cityId ? 'border-rose-300 focus:ring-rose-500' : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      disabled={citiesLoading}
                    >
                      <option value="">Select a city</option>
                      {cities.map(city => (
                        <option key={city.id} value={city.id}>
                          {city.name} (ID: {city.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  {citiesLoading && (
                    <p className="mt-2 text-sm text-gray-600">Loading cities...</p>
                  )}
                  {citiesError && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-2 text-sm text-rose-600 flex items-center space-x-1"
                    >
                      <X className="w-4 h-4" />
                      <span>{citiesError}</span>
                    </motion.p>
                  )}
                  {formErrors.cityId && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-2 text-sm text-rose-600 flex items-center space-x-1"
                    >
                      <X className="w-4 h-4" />
                      <span>{formErrors.cityId}</span>
                    </motion.p>
                  )}
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 text-sm md:text-base"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={{ scale: isLoading ? 1 : 1.02 }}
                    whileTap={{ scale: isLoading ? 1 : 0.98 }}
                    className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{modalMode === 'add' ? 'Adding...' : 'Updating...'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 md:w-5 md:h-5" />
                        <span>{modalMode === 'add' ? 'Add Hotel' : 'Update Hotel'}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ManageHotels;