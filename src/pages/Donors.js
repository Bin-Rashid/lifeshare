import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../services/firebase';
import useSWR from 'swr';

const fetcher = async () => {
  const donorsSnapshot = await getDocs(collection(db, 'users'));
  return donorsSnapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() }))
    .filter(user => user.role === 'donor');
};

export default function Donors() {
  const { data: donors, error, mutate } = useSWR('donors', fetcher);
  const [filters, setFilters] = useState({
    district: '',
    city: '',
    bloodGroup: ''
  });
  const [filteredDonors, setFilteredDonors] = useState([]);

  useEffect(() => {
    if (donors) {
      let result = donors;
      
      if (filters.district) {
        result = result.filter(donor => 
          donor.district?.toLowerCase().includes(filters.district.toLowerCase())
        );
      }
      
      if (filters.city) {
        result = result.filter(donor => 
          donor.city?.toLowerCase().includes(filters.city.toLowerCase())
        );
      }
      
      if (filters.bloodGroup) {
        result = result.filter(donor => donor.bloodGroup === filters.bloodGroup);
      }
      
      setFilteredDonors(result);
    }
  }, [donors, filters]);

  const isEligible = (lastDonateDate) => {
    if (!lastDonateDate) return true;
    const lastDonate = lastDonateDate.toDate ? lastDonateDate.toDate() : new Date(lastDonateDate);
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    return lastDonate < threeMonthsAgo;
  };

  const getDaysUntilEligible = (lastDonateDate) => {
    const lastDonate = lastDonateDate.toDate ? lastDonateDate.toDate() : new Date(lastDonateDate);
    const nextEligibleDate = new Date(lastDonate);
    nextEligibleDate.setMonth(nextEligibleDate.getMonth() + 3);
    const today = new Date();
    const diffTime = nextEligibleDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const formatDate = (date) => {
    if (!date) return 'কখনোই না';
    const jsDate = date.toDate ? date.toDate() : new Date(date);
    return jsDate.toLocaleDateString('bn-BD');
  };

  if (error) return (
    <div className="container mx-auto px-4 py-8 text-center">
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
        ডেটা লোড করতে সমস্যা হচ্ছে
      </div>
    </div>
  );

  if (!donors) return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500"></div>
      </div>
    </div>
  );

  const uniqueDistricts = [...new Set(donors.map(d => d.district).filter(Boolean))].sort();
  const uniqueCities = [...new Set(donors.map(d => d.city).filter(Boolean))].sort();
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-center mb-4 bangla-font">রক্তদাতাগণ</h1>
      <p className="text-xl text-gray-600 text-center mb-8 bangla-font">
        আমাদের স্বেচ্ছাসেবী রক্তদাতাদের তালিকা
      </p>
      
      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
        <h2 className="text-2xl font-semibold mb-6 bangla-font text-center">ফিল্টার করুন</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 bangla-font text-lg">
              জেলা
            </label>
            <select
              value={filters.district}
              onChange={(e) => setFilters(prev => ({ ...prev, district: e.target.value }))}
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
            >
              <option value="">সব জেলা</option>
              {uniqueDistricts.map(district => (
                <option key={district} value={district}>{district}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 bangla-font text-lg">
              শহর
            </label>
            <select
              value={filters.city}
              onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
            >
              <option value="">সব শহর</option>
              {uniqueCities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 bangla-font text-lg">
              রক্তের গ্রুপ
            </label>
            <select
              value={filters.bloodGroup}
              onChange={(e) => setFilters(prev => ({ ...prev, bloodGroup: e.target.value }))}
              className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
            >
              <option value="">সব গ্রুপ</option>
              {bloodGroups.map(group => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex justify-center mt-6">
          <button
            onClick={() => setFilters({ district: '', city: '', bloodGroup: '' })}
            className="bg-gray-500 text-white px-8 py-3 rounded-xl hover:bg-gray-600 transition-colors bangla-font text-lg"
          >
            ফিল্টার রিসেট
          </button>
        </div>
      </div>

      {/* Results Count */}
      <div className="bg-blue-50 rounded-xl p-4 mb-6">
        <p className="text-center text-blue-800 bangla-font text-lg">
          মোট রক্তদাতা: <span className="font-bold">{filteredDonors.length} জন</span>
        </p>
      </div>

      {/* Donors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredDonors.map(donor => (
          <div key={donor.id} className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="donor-gradient p-6">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-red-500 text-2xl font-bold border-4 border-white shadow-lg">
                  {donor.photoURL ? (
                    <img 
                      src={donor.photoURL} 
                      alt={donor.fullName}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                  ) : (
                    donor.fullName?.charAt(0) || 'D'
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-semibold text-white bangla-font">{donor.fullName}</h3>
                  <div className="bg-white bg-opacity-20 rounded-full px-4 py-1 mt-2">
                    <p className="text-white text-lg font-bold">{donor.bloodGroup}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 bangla-font text-lg">বয়স:</span>
                  <span className="font-semibold text-lg">{donor.age} বছর</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 bangla-font text-lg">জেলা:</span>
                  <span className="font-semibold bangla-font text-lg">{donor.district}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 bangla-font text-lg">শহর:</span>
                  <span className="font-semibold bangla-font text-lg">{donor.city}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 bangla-font text-lg">ফোন:</span>
                  <span className="font-semibold text-lg dir-ltr">{donor.phone}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 bangla-font text-lg">সর্বশেষ দান:</span>
                  <span className="font-semibold bangla-font text-lg">{formatDate(donor.lastDonateDate)}</span>
                </div>
                
                {/* Eligibility Status */}
                <div className="mt-6 p-4 rounded-xl border-2">
                  {isEligible(donor.lastDonateDate) ? (
                    <div className="text-green-600 font-semibold text-center bangla-font text-lg">
                      <div className="flex items-center justify-center space-x-2">
                        <span className="text-2xl">✅</span>
                        <span>তিনি এখন রক্ত দিতে পারবেন</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-orange-600 text-center">
                      <div className="bangla-font text-lg mb-2">⏳ আবার রক্তদানে প্রস্তুত হতে:</div>
                      <div className="font-bold text-2xl">
                        {getDaysUntilEligible(donor.lastDonateDate)} দিন বাকি
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredDonors.length === 0 && (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">😔</div>
          <p className="text-2xl text-gray-600 bangla-font mb-4">কোন রক্তদাতা পাওয়া যায়নি</p>
          <p className="text-lg text-gray-500 bangla-font">
            অনুগ্রহ করে ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন
          </p>
        </div>
      )}
    </div>
  );
}