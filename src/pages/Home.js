import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function Home() {
  const [stats, setStats] = useState({ donors: 0, donations: 0, cities: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const donorsSnapshot = await getDocs(collection(db, 'users'));
      const donors = donorsSnapshot.docs.filter(doc => doc.data().role === 'donor');
      const uniqueCities = new Set(donors.map(donor => donor.data().city)).size;
      
      setStats({ 
        donors: donors.length, 
        donations: donors.length * 3, // Mock data
        cities: uniqueCities
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <div>
      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6 transform hover:scale-105 transition-transform">
              <div className="text-5xl font-bold text-red-500 mb-3">{stats.donors}+</div>
              <div className="text-gray-600 bangla-font text-xl">সক্রিয় রক্তদাতা</div>
            </div>
            <div className="p-6 transform hover:scale-105 transition-transform">
              <div className="text-5xl font-bold text-red-500 mb-3">{stats.donations}+</div>
              <div className="text-gray-600 bangla-font text-xl">রক্তদান সম্পন্ন</div>
            </div>
            <div className="p-6 transform hover:scale-105 transition-transform">
              <div className="text-5xl font-bold text-red-500 mb-3">{stats.cities}+</div>
              <div className="text-gray-600 bangla-font text-xl">সেবার শহর</div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-red-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-8 bangla-font">একটি জীবন বাঁচান আজই</h2>
            <p className="text-xl text-gray-600 mb-8 bangla-font leading-relaxed">
              আপনার একটু অবদান পারে একজন মানুষের জীবন বাঁচাতে। রক্তদাতা হিসেবে রেজিস্টার করুন অথবা প্রয়োজন হলে রক্তদাতা খুঁজে নিন।
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link 
                to="/register" 
                className="bg-red-500 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-red-600 transition-all transform hover:scale-105 shadow-lg bangla-font"
              >
                রক্তদাতা হোন
              </Link>
              <Link 
                to="/donors" 
                className="border-2 border-red-500 text-red-500 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-red-500 hover:text-white transition-all transform hover:scale-105 shadow-lg bangla-font"
              >
                রক্তদাতা খুঁজুন
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 bangla-font">কিভাবে কাজ করে?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 transform hover:scale-105 transition-transform">
              <div className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-6 shadow-lg">
                ১
              </div>
              <h3 className="text-2xl font-semibold mb-4 bangla-font">রেজিস্টার করুন</h3>
              <p className="text-gray-600 bangla-font text-lg leading-relaxed">
                আপনার তথ্য দিয়ে রেজিস্টার করুন এবং রক্তদাতা হিসেবে নিজেকে যুক্ত করুন
              </p>
            </div>
            <div className="text-center p-6 transform hover:scale-105 transition-transform">
              <div className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-6 shadow-lg">
                ২
              </div>
              <h3 className="text-2xl font-semibold mb-4 bangla-font">খুঁজুন বা খুঁজে নিন</h3>
              <p className="text-gray-600 bangla-font text-lg leading-relaxed">
                রক্তদাতা খুঁজুন অথবা আপনার প্রয়োজন হলে রক্তের জন্য অনুরোধ করুন
              </p>
            </div>
            <div className="text-center p-6 transform hover:scale-105 transition-transform">
              <div className="w-24 h-24 bg-red-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-6 shadow-lg">
                ৩
              </div>
              <h3 className="text-2xl font-semibold mb-4 bangla-font">জীবন বাঁচান</h3>
              <p className="text-gray-600 bangla-font text-lg leading-relaxed">
                রক্তদান করে একজন মানুষের জীবন বাঁচাতে সহায়তা করুন
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Blood Groups Info */}
      <section className="py-16 bg-gradient-to-br from-red-50 to-blue-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 bangla-font">রক্তের গ্রুপ সমূহ</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
              <div key={group} className="bg-white rounded-xl p-6 text-center shadow-lg transform hover:scale-105 transition-transform">
                <div className="text-2xl font-bold text-red-500 bangla-font">{group}</div>
                <div className="text-gray-600 bangla-font mt-2">রক্তের গ্রুপ</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}