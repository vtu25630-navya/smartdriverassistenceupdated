import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import UserNavbar from './UserNavbar';
import UserDashboardOverview from './UserDashboardOverview';
import ViewCities from './ViewCities';
import SelectCity from './SelectCity';
import ViewPlaces from './ViewPlaces';
import ViewHotels from './ViewHotels';
import BookHotel from './BookHotel';
import BookingHistory from './BookingHistory';
import UserProfile from './UserProfile';
import axios from 'axios';

const UserDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [selectedHotel, setSelectedHotel] = useState(null);

  // Fetch user data from sessionStorage or backend
  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = JSON.parse(sessionStorage.getItem('user'));
      if (storedUser?.user?.id) {
        try {
          // Optionally fetch user details from backend
          const response = await axios.get(`http://localhost:8080/api/user/profile/${storedUser.user.id}`);
          setUser(response.data.user || {
            name: storedUser.user.username || 'John Traveler',
            email: storedUser.user.email || 'john@example.com',
            role: 'Traveler',
            membership: 'Premium',
          });
        } catch (error) {
          console.error('Failed to fetch user:', error);
          setUser({
            name: storedUser.user.username || 'John Traveler',
            email: storedUser.user.email || 'john@example.com',
            role: 'Traveler',
            membership: 'Premium',
          });
        }
      } else {
        window.location.href = '/login'; // Redirect to login if no user data
      }
    };
    fetchUser();
  }, []);

  const handleBookHotel = (hotel) => {
    setSelectedHotel(hotel);
    setActiveSection('book-hotel');
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <UserDashboardOverview />;
      case 'view-cities':
        return <ViewCities />;
      case 'select-city':
        return <SelectCity />;
      case 'view-places':
        return <ViewPlaces />;
      case 'view-hotels':
        return <ViewHotels onBookHotel={handleBookHotel} />;
      case 'book-hotel':
        return <BookHotel selectedHotel={selectedHotel} setActiveSection={setActiveSection} />;
      case 'booking-history':
        return <BookingHistory />;
      case 'profile':
        return <UserProfile user={user} />;
      default:
        return <UserDashboardOverview />;
    }
  };

  if (!user) {
    return null; // Render nothing while loading user
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 font-poppins relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%233b82f6%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>

      <UserNavbar
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        user={user}
      />

      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 relative z-10">
        {renderSection()}
      </main>
    </div>
  );
};

export default UserDashboard;