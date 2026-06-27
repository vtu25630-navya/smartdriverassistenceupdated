import React from 'react'
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Homepage from './components/Homepage';
import Login from './components/Login';
import Register from './components/USER/Register';
import AdminDashboard from './components/ADMIN/AdminDashboard';
import UserDashboard from './components/USER/UserDashboard';
import Demo from './components/demo';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path='/' element={<Homepage/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/register' element={<Register/>}/>

        {/* ADMIN */}
        <Route path='/admin-dashboard' element={<AdminDashboard/>}/>

        {/* USER */}
        <Route path='/user-dashboard' element={<UserDashboard/>}/>
        <Route path='/demo' element={<Demo/>}/>
      </Routes>
    </Router>
  )
}

export default App