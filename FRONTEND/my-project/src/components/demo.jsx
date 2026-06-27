// create count button using class components with tailwindcss and add increment and decrement functionality with styling and animation


// create a function to print even number
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import axios from 'axios';
const Demo = () => {
  const [count, setCount] = useState(0);

  const increment = () => {
    setCount(prevCount => prevCount + 1);
  };

  const decrement = () => {
    setCount(prevCount => (prevCount > 0 ? prevCount - 1 : 0));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-screen bg-gray-100"
    >
      <div className="bg-white p-6 rounded-2xl shadow-lg flex items-center space-x-4">
        <button
          onClick={decrement}
          className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
        >
          <Minus className="w-5 h-5" />
        </button>
        <span className="text-2xl font-bold">{count}</span>
        <button
          onClick={increment}
          className="p-3 bg-green-500 text-white rounded-full hover:bg-green-600 transition"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}; 
export default Demo;





