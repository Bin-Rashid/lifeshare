import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Header() {
  const { currentUser, userData, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <header className="hero-gradient text-white shadow-lg relative">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <span className="text-red-500 text-2xl font-bold">❤️</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bangla-font">লাইফশেয়ার</h1>
              <p className="text-sm opacity-90">LifeShare</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="hover:text-red-100 transition-colors bangla-font text-lg">
              হোম
            </Link>
            <Link to="/donors" className="hover:text-red-100 transition-colors bangla-font text-lg">
              রক্তদাতাগণ
            </Link>
            <Link to="/register" className="hover:text-red-100 transition-colors bangla-font text-lg">
              রক্তদাতা হোন
            </Link>
            
            {currentUser ? (
              <div className="flex items-center space-x-4">
                {userData?.role === 'admin' && (
                  <Link to="/admin" className="bg-white text-red-500 px-4 py-2 rounded-lg font-semibold hover:bg-red-50 transition-colors bangla-font">
                    এডমিন
                  </Link>
                )}
                <Link to="/profile" className="flex items-center space-x-2 hover:text-red-100">
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border-2 border-red-300">
                    {userData?.photoURL ? (
                      <img 
                        src={userData.photoURL} 
                        alt={userData.fullName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-red-500 font-semibold text-lg">
                        {userData?.fullName?.charAt(0) || 'U'}
                      </span>
                    )}
                  </div>
                  <span className="bangla-font text-lg">প্রোফাইল</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors bangla-font text-lg"
                >
                  লগআউট
                </button>
              </div>
            ) : (
              <Link 
                to="/register" 
                className="bg-white text-red-500 px-6 py-2 rounded-lg font-semibold hover:bg-red-50 transition-all transform hover:scale-105 bangla-font text-lg"
              >
                লগইন/রেজিস্টার
              </Link>
            )}
          </nav>

          {/* Mobile menu button */}
          <button 
            className="md:hidden text-white p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        {/* Hero Quote Section */}
        <div className="text-center mt-6 pb-4">
          <QuoteDisplay />
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-red-600 bg-opacity-95 backdrop-blur-sm z-50">
          <div className="container mx-auto px-4 py-4 space-y-4">
            <Link to="/" className="block hover:text-red-100 bangla-font text-lg" onClick={() => setIsMenuOpen(false)}>হোম</Link>
            <Link to="/donors" className="block hover:text-red-100 bangla-font text-lg" onClick={() => setIsMenuOpen(false)}>রক্তদাতাগণ</Link>
            <Link to="/register" className="block hover:text-red-100 bangla-font text-lg" onClick={() => setIsMenuOpen(false)}>রক্তদাতা হোন</Link>
            {currentUser && (
              <>
                <Link to="/profile" className="block hover:text-red-100 bangla-font text-lg" onClick={() => setIsMenuOpen(false)}>প্রোফাইল</Link>
                {userData?.role === 'admin' && (
                  <Link to="/admin" className="block hover:text-red-100 bangla-font text-lg" onClick={() => setIsMenuOpen(false)}>এডমিন</Link>
                )}
                <button 
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="block w-full text-left bangla-font text-lg text-red-200 hover:text-white"
                >
                  লগআউট
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

// Quote Display Component
function QuoteDisplay() {
  const [quote, setQuote] = useState('রক্তদান করুন, জীবন বাঁচান');

  // In a real app, you'd fetch this from Firebase
  React.useEffect(() => {
    // This would be replaced with actual Firestore call
    const savedQuote = localStorage.getItem('heroQuote');
    if (savedQuote) {
      setQuote(savedQuote);
    }
  }, []);

  return (
    <p className="text-2xl md:text-3xl bangla-font italic text-white drop-shadow-lg">
      "{quote}"
    </p>
  );
}