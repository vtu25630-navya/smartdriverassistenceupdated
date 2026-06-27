import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Car,
  MapPin,
  Hotel,
  Calendar,
  Star,
  Users,
  Shield,
  Navigation,
  Clock,
  ChevronRight,
  Play,
  Route,
  Compass,
  Map,
  TrendingUp,
  CheckCircle,
  Mountain,
  Sun,
  Palette,
  Globe,
} from "lucide-react";

const SmartDriverHomepage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    {
      icon: <Route className="w-8 h-8" />,
      title: "Multi-point Trip Planning",
      description:
        "Plan your entire day trip with multiple stops and optimized routes",
      color: "from-amber-500 to-orange-500",
      bgColor: "bg-gradient-to-br from-amber-50 to-orange-50",
      iconBg: "bg-gradient-to-r from-amber-500 to-orange-500",
    },
    {
      icon: <Hotel className="w-8 h-8" />,
      title: "Smart Hotel Booking",
      description:
        "Find and book hotels near your travel destinations seamlessly",
      color: "from-emerald-500 to-green-500",
      bgColor: "bg-gradient-to-br from-emerald-50 to-green-50",
      iconBg: "bg-gradient-to-r from-emerald-500 to-green-500",
    },
    {
      icon: <Navigation className="w-8 h-8" />,
      title: "Route Optimization",
      description: "AI-powered route planning to save time and fuel",
      color: "from-rose-500 to-pink-500",
      bgColor: "bg-gradient-to-br from-rose-50 to-pink-50",
      iconBg: "bg-gradient-to-r from-rose-500 to-pink-500",
    },
    {
      icon: <Compass className="w-8 h-8" />,
      title: "Time Management",
      description:
        "Smart scheduling considering visit durations and travel time",
      color: "from-cyan-500 to-teal-500",
      bgColor: "bg-gradient-to-br from-cyan-50 to-teal-50",
      iconBg: "bg-gradient-to-r from-cyan-500 to-teal-500",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Travel Blogger",
      content:
        "This app revolutionized how I plan my road trips. The multi-point planning is incredible!",
      rating: 5,
      avatar: "SJ",
    },
    {
      name: "Mike Chen",
      role: "Family Traveler",
      content:
        "Made our 5-city day trip stress-free. The hotel integration saved us hours.",
      rating: 5,
      avatar: "MC",
    },
    {
      name: "Emily Rodriguez",
      role: "Adventure Seeker",
      content:
        "The route optimization feature helped us discover hidden gems along the way.",
      rating: 4,
      avatar: "ER",
    },
  ];

  const stats = [
    {
      number: "50K+",
      label: "Happy Travelers",
      icon: <Users className="w-6 h-6" />,
      color: "text-amber-400",
    },
    {
      number: "200+",
      label: "Cities Covered",
      icon: <Map className="w-6 h-6" />,
      color: "text-emerald-400",
    },
    {
      number: "15K+",
      label: "Hotels Listed",
      icon: <Hotel className="w-6 h-6" />,
      color: "text-rose-400",
    },
    {
      number: "4.8",
      label: "User Rating",
      icon: <Star className="w-6 h-6" />,
      color: "text-cyan-400",
    },
  ];

  const popularDestinations = [
    {
      name: "Mountain Trail",
      image: "🌄",
      travelers: "12.5K",
      color: "from-amber-500 to-orange-500",
    },
    {
      name: "Coastal Drive",
      image: "🌊",
      travelers: "8.7K",
      color: "from-cyan-500 to-teal-500",
    },
    {
      name: "Historic Tour",
      image: "🏛️",
      travelers: "15.2K",
      color: "from-emerald-500 to-green-500",
    },
    {
      name: "Wine Country",
      image: "🍷",
      travelers: "6.3K",
      color: "from-rose-500 to-pink-500",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 font-poppins">
      {/* Navigation */}
      <motion.nav
        className={`fixed w-full z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-lg shadow-lg py-2"
            : "bg-transparent py-4"
        }`}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between">
            <motion.div
              className="flex items-center space-x-3"
              whileHover={{ scale: 1.05 }}
            >
              <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
                <Car className="w-6 h-6 text-white" />
              </div>
              <span
                className={`text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent ${
                  isScrolled ? "" : "text-white"
                }`}
              >
                GoTrip
              </span>
            </motion.div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              {["Features", "Destinations", "Testimonials", "How It Works"].map(
                (item) => (
                  <motion.a
                    key={item}
                    href={`#${item.toLowerCase().replace(" ", "-")}`}
                    className={`font-medium transition-colors duration-300 ${
                      isScrolled
                        ? "text-gray-700 hover:text-amber-600"
                        : "text-white hover:text-amber-200"
                    }`}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {item}
                  </motion.a>
                )
              )}
            </div>

            <div className="hidden md:flex items-center space-x-4">
              <Link to="/login">
                <motion.button
                  className={`px-6 py-2 font-semibold rounded-xl transition-colors duration-300 ${
                    isScrolled
                      ? "text-amber-600 hover:bg-amber-50"
                      : "text-white hover:bg-white/20"
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Login
                </motion.button>
              </Link>
              <Link to="/register">
                <motion.button
                  className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:shadow-xl transition-all duration-300 shadow-lg"
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 20px 40px -10px rgba(245, 158, 11, 0.5)",
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  Get Started
                </motion.button>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              whileTap={{ scale: 0.95 }}
            >
              <div className="space-y-1">
                <div
                  className={`w-6 h-0.5 transition-all ${
                    isScrolled ? "bg-gray-700" : "bg-white"
                  }`}
                ></div>
                <div
                  className={`w-6 h-0.5 transition-all ${
                    isScrolled ? "bg-gray-700" : "bg-white"
                  }`}
                ></div>
                <div
                  className={`w-4 h-0.5 transition-all ${
                    isScrolled ? "bg-gray-700" : "bg-white"
                  }`}
                ></div>
              </div>
            </motion.button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <motion.div
              className="md:hidden mt-4 py-4 bg-white/95 backdrop-blur-lg rounded-xl shadow-lg"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="flex flex-col space-y-4">
                {[
                  "Features",
                  "Destinations",
                  "Testimonials",
                  "How It Works",
                ].map((item) => (
                  <a
                    key={item}
                    href={`#${item.toLowerCase().replace(" ", "-")}`}
                    className="text-gray-700 hover:text-amber-600 font-medium transition-colors duration-300 px-4 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item}
                  </a>
                ))}
                <div className="flex space-x-4 pt-4 px-4">
                  <Link
                    to="/login"
                    className="flex-1"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <button className="w-full py-2 text-amber-600 font-semibold rounded-lg border border-amber-600">
                      Login
                    </button>
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <button className="w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-lg">
                      Get Started
                    </button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 via-orange-500/20 to-rose-500/20"></div>
        <div className="container mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 mb-6 shadow-lg"
              >
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-medium text-gray-700">
                  Trusted by 50K+ Travelers
                </span>
              </motion.div>

              <h1 className="text-5xl md:text-6xl font-bold text-gray-800 leading-tight">
                Smart Driver
                <span className="block bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 bg-clip-text text-transparent">
                  Assistance
                </span>
                For Multipoint Trips
              </h1>
              <p className="text-xl text-gray-600 mt-6 leading-relaxed">
                Plan your perfect day trip with intelligent route optimization,
                hotel bookings, and destination management—all in one seamless
                platform.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <Link to="/register">
                  <motion.button
                    className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:shadow-2xl transition-all duration-300 shadow-lg flex items-center justify-center space-x-3"
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 25px 50px -12px rgba(245, 158, 11, 0.5)",
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span>Start Your Journey</span>
                    <ChevronRight className="w-5 h-5" />
                  </motion.button>
                </Link>

                <motion.button
                  className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-xl border border-gray-300 hover:border-amber-500 hover:text-amber-600 transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Play className="w-5 h-5" />
                  <span>Watch Demo</span>
                </motion.button>
              </div>

              <div className="flex items-center space-x-8 mt-8">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full border-2 border-white shadow-lg"
                    ></div>
                  ))}
                </div>
                <div className="text-gray-600">
                  <p className="font-semibold">Join 50,000+ travelers</p>
                  <div className="flex items-center space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                    <span className="text-sm">4.8/5 rating</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-white to-amber-50 rounded-3xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-500 border border-white/50">
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white shadow-lg">
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center space-x-3">
                      <Car className="w-7 h-7" />
                      <span className="font-bold text-lg">Trip Planner</span>
                    </div>
                    <Shield className="w-6 h-6" />
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        name: "Mountain View Resort",
                        time: "09:00 AM",
                        color: "bg-emerald-400",
                      },
                      {
                        name: "Historic Downtown",
                        time: "11:30 AM",
                        color: "bg-cyan-400",
                      },
                      {
                        name: "Lakeside Restaurant",
                        time: "01:00 PM",
                        color: "bg-amber-400",
                      },
                      {
                        name: "Sunset Point",
                        time: "06:00 PM",
                        color: "bg-rose-400",
                      },
                    ].map((stop, index) => (
                      <motion.div
                        key={stop.name}
                        className="flex items-center space-x-4 p-3 bg-white/10 rounded-xl"
                        whileHover={{ scale: 1.02 }}
                      >
                        <div
                          className={`w-4 h-4 ${stop.color} rounded-full`}
                        ></div>
                        <span className="flex-1">{stop.name}</span>
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">{stop.time}</span>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/20">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Total Distance</span>
                      <span className="font-semibold">156 km</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Estimated Time</span>
                      <span className="font-semibold">8h 30m</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating elements */}
              <motion.div
                className="absolute -top-6 -right-6 bg-white rounded-2xl shadow-2xl p-4 border border-gray-100"
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-emerald-500" />
                  <div>
                    <p className="font-bold text-gray-800">12 trips</p>
                    <p className="text-xs text-gray-500">today</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-2xl p-4 border border-gray-100"
                animate={{ y: [0, 15, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1.5 }}
              >
                <div className="flex items-center space-x-3">
                  <Hotel className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="font-bold text-gray-800">3 hotels</p>
                    <p className="text-xs text-gray-500">booked</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Smart Travel{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Features
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to plan and execute the perfect
              multi-destination day trip
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className={`${feature.bgColor} rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/50`}
              >
                <div
                  className={`p-3 rounded-2xl ${feature.iconBg} w-fit text-white mb-4`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section
        id="destinations"
        className="py-20 bg-gradient-to-br from-amber-50 to-orange-50 px-6"
      >
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              Popular{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Destinations
              </span>
            </h2>
            <p className="text-xl text-gray-600">
              Discover the most loved travel routes
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularDestinations.map((destination, index) => (
              <motion.div
                key={destination.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group"
              >
                <div
                  className={`text-4xl mb-4 p-4 rounded-2xl bg-gradient-to-r ${destination.color} w-fit text-white group-hover:scale-110 transition-transform duration-300`}
                >
                  {destination.image}
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {destination.name}
                </h3>
                <div className="flex items-center space-x-2 text-gray-600">
                  <Users className="w-4 h-4" />
                  <span className="text-sm">
                    {destination.travelers} travelers
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className={`${stat.color} mb-4 flex justify-center`}>
                  {stat.icon}
                </div>
                <div className="text-4xl md:text-5xl font-bold mb-2">
                  {stat.number}
                </div>
                <div className="text-amber-100 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-white px-6">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              What{" "}
              <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                Travelers
              </span>{" "}
              Say
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of satisfied travelers
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto relative">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl shadow-xl p-8 border border-white/50"
            >
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                    {testimonials[currentSlide].avatar}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">
                        {testimonials[currentSlide].name}
                      </h4>
                      <p className="text-gray-600">
                        {testimonials[currentSlide].role}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1 ml-auto">
                      {[...Array(testimonials[currentSlide].rating)].map(
                        (_, i) => (
                          <Star
                            key={i}
                            className="w-5 h-5 fill-amber-400 text-amber-400"
                          />
                        )
                      )}
                    </div>
                  </div>
                  <p className="text-gray-700 text-lg leading-relaxed">
                    "{testimonials[currentSlide].content}"
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="flex justify-center space-x-3 mt-8">
              {testimonials.map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentSlide
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 w-8"
                      : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="container mx-auto px-6 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-6xl font-bold mb-6">
              Ready to Transform Your
              <span className="block">Travel Experience?</span>
            </h2>
            <p className="text-xl text-amber-100 mb-8 max-w-2xl mx-auto">
              Join thousands of smart travelers who plan perfect day trips with
              our intelligent assistant
            </p>
            <Link to="/register">
              <motion.button
                className="px-12 py-4 bg-white text-gray-800 font-bold rounded-2xl hover:shadow-2xl transition-all duration-300 shadow-2xl text-lg flex items-center space-x-3 mx-auto"
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 30px 60px -12px rgba(0, 0, 0, 0.3)",
                }}
                whileTap={{ scale: 0.95 }}
              >
                <span>Start Planning Your Trip Today</span>
                <Compass className="w-5 h-5" />
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <motion.div
                className="flex items-center space-x-3 mb-6"
                whileHover={{ scale: 1.05 }}
              >
                <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl">
                  <Car className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">GoTrip</span>
              </motion.div>
              <p className="text-gray-400 leading-relaxed">
                Smart driver assistance for seamless multi-point day trip
                planning and hotel bookings.
              </p>
            </div>

            {[
              {
                title: "Quick Links",
                links: ["About", "Features", "Pricing", "Contact"],
              },
              {
                title: "Support",
                links: [
                  "Help Center",
                  "Privacy Policy",
                  "Terms of Service",
                  "FAQ",
                ],
              },
              {
                title: "Account",
                links: [
                  <Link
                    to="/login"
                    className="hover:text-white transition-colors"
                  >
                    Login
                  </Link>,
                  <Link
                    to="/register"
                    className="hover:text-white transition-colors"
                  >
                    Register
                  </Link>,
                  "Profile",
                  "Settings",
                ],
              },
            ].map((column, index) => (
              <div key={column.title}>
                <h4 className="font-bold text-lg mb-6">{column.title}</h4>
                <ul className="space-y-3">
                  {column.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      {typeof link === "string" ? (
                        <a
                          href="#"
                          className="text-gray-400 hover:text-white transition-colors duration-300 flex items-center space-x-2"
                        >
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                          <span>{link}</span>
                        </a>
                      ) : (
                        <div className="text-gray-400 hover:text-white transition-colors duration-300 flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                          {link}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h4 className="font-bold text-lg mb-6">Contact</h4>
              <ul className="space-y-3 text-gray-400">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>support@GoTrip.com</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>+1 (555) 123-4567</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>San Francisco, CA</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>
              &copy; 2025 GoTrip. All rights reserved. Made with ❤️ for
              travelers
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SmartDriverHomepage;
