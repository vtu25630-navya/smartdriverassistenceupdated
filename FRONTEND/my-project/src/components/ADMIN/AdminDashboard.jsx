import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AdminNavbar from './AdminNavbar';
import DashboardOverview from './DashboardOverview';
import AddCity from './AddCity';
import ManagePlaces from './ManagePlaces';
import ManageHotels from './ManageHotels';
import ViewBookings from './ViewBookings';
import ViewFeedbacks from './ViewFeedbacks';
import Profile from './Profile';

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [user] = useState({
    name: 'Admin User',
    email: 'admin@gotrip.com',
    role: 'Administrator'
  });

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'add-city':
        return <AddCity />;
      case 'manage-places':
        return <ManagePlaces />;
      case 'manage-hotels':
        return <ManageHotels />;
      case 'view-bookings':
        return <ViewBookings />;
      case 'view-feedbacks':
        return <ViewFeedbacks />;
      case 'profile':
        return <Profile user={user} />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 font-poppins relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23fbbf24%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-40"></div>
      
      <AdminNavbar 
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

export default AdminDashboard;