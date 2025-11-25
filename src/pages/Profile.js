import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storage } from '../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function Profile() {
  const { currentUser, userData, updateUserProfile, deleteUserAccount } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    fullName: userData?.fullName || '',
    age: userData?.age || '',
    phone: userData?.phone || '',
    city: userData?.city || '',
    district: userData?.district || '',
    lastDonateDate: userData?.lastDonateDate ? 
      new Date(userData.lastDonateDate.seconds * 1000).toISOString().split('T')[0] : '',
    bloodGroup: userData?.bloodGroup || ''
  });

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleImageChange = async (e) => {
    if (e.target.files[0]) {
      setLoading(true);
      try {
        const imageRef = ref(storage, `profilePictures/${currentUser.uid}_${Date.now()}`);
        const snapshot = await uploadBytes(imageRef, e.target.files[0]);
        const photoURL = await getDownloadURL(snapshot.ref);
        
        await updateUserProfile(currentUser.uid, { photoURL });
        setMessage('প্রোফাইল ছবি আপডেট করা হয়েছে');
      } catch (error) {
        setMessage('ছবি আপলোডে সমস্যা: ' + error.message);
      }
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await updateUserProfile(currentUser.uid, {
        ...formData,
        age: parseInt(formData.age),
        lastDonateDate: formData.lastDonateDate ? new Date(formData.lastDonateDate) : null
      });
      
      setMessage('প্রোফাইল সফলভাবে আপডেট করা হয়েছে');
      setIsEditing(false);
    } catch (error) {
      setMessage('আপডেটে সমস্যা: ' + error.message);
    }
    
    setLoading(false);
  };

  const isEligible = () => {
    if (!userData?.lastDonateDate) return true;
    const lastDonate = new Date(userData.lastDonateDate.seconds * 1000);
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    return lastDonate < threeMonthsAgo;
  };

  const getDaysUntilEligible = () => {
    if (!userData?.lastDonateDate) return 0;
    const lastDonate = new Date(userData.lastDonateDate.seconds * 1000);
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

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Profile Header */}
        <div className="hero-gradient text-white p-8">
          <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8">
            <div className="relative">
              <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center text-red-500 text-4xl font-bold border-4 border-white shadow-xl">
                {userData?.photoURL ? (
                  <img 
                    src={userData.photoURL} 
                    alt={userData.fullName}
                    className="w-32 h-32 rounded-full object-cover"
                  />
                ) : (
                  userData?.fullName?.charAt(0) || 'U'
                )}
              </div>
              <label className="absolute bottom-2 right-2 bg-white text-red-500 p-2 rounded-full cursor-pointer shadow-lg hover:bg-red-50 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                </svg>
              </label>
            </div>
            <div className="text-center md:text-left">
              <h1 className="text-4xl font-bold bangla-font">{userData?.fullName}</h1>
              <div className="flex items-center justify-center md:justify-start space-x-4 mt-4">
                <div className="bg-white bg-opacity-20 rounded-full px-6 py-2">
                  <p className="text-white text-xl font-bold">{userData?.bloodGroup}</p>
                </div>
                <p className="text-xl opacity-90 bangla-font">{userData?.city}, {userData?.district}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <div className="p-6 border-b">
          <div className={`p-6 rounded-xl text-center ${
            isEligible() ? 'bg-green-100 text-green-800 border-2 border-green-300' : 'bg-orange-100 text-orange-800 border-2 border-orange-300'
          }`}>
            {isEligible() ? (
              <div className="flex items-center justify-center space-x-3">
                <span className="text-3xl">✅</span>
                <div>
                  <div className="text-2xl font-semibold bangla-font">আপনি এখন রক্ত দিতে পারবেন</div>
                  <div className="text-lg mt-2">সর্বশেষ রক্তদান: {formatDate(userData?.lastDonateDate)}</div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-3">
                <span className="text-3xl">⏳</span>
                <div>
                  <div className="text-2xl font-semibold bangla-font">আবার রক্তদানে প্রস্তুত হতে:</div>
                  <div className="text-4xl font-bold mt-2">{getDaysUntilEligible()} দিন বাকি</div>
                  <div className="text-lg mt-2">সর্বশেষ রক্তদান: {formatDate(userData?.lastDonateDate)}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className="p-4 bg-blue-100 text-blue-700 text-center text-lg">
            {message}
          </div>
        )}

        {/* Profile Form */}
        <div className="p-8">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                    পূর্ণ নাম
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                    বয়স
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                    রক্তের গ্রুপ
                  </label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                  >
                    <option value="">গ্রুপ নির্বাচন করুন</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                    মোবাইল নম্বর
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                    জেলা
                  </label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                  />
                </div>

                <div>
                  <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                    শহর
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                  সর্বশেষ রক্তদানের তারিখ
                </label>
                <input
                  type="date"
                  name="lastDonateDate"
                  value={formData.lastDonateDate}
                  onChange={handleChange}
                  className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-red-500 text-white px-8 py-4 rounded-xl font-semibold hover:bg-red-600 transition-colors disabled:opacity-50 bangla-font text-lg"
                >
                  {loading ? 'সেভ হচ্ছে...' : 'আপডেট করুন'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="bg-gray-500 text-white px-8 py-4 rounded-xl font-semibold hover:bg-gray-600 transition-colors bangla-font text-lg"
                >
                  বাতিল
                </button>
              </div>
            </form>
          ) : (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <label className="text-lg font-medium text-gray-500 bangla-font">ইমেইল</label>
                    <p className="text-xl mt-2">{currentUser?.email}</p>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <label className="text-lg font-medium text-gray-500 bangla-font">বয়স</label>
                    <p className="text-xl mt-2">{userData?.age} বছর</p>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <label className="text-lg font-medium text-gray-500 bangla-font">মোবাইল</label>
                    <p className="text-xl mt-2 dir-ltr">{userData?.phone}</p>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <label className="text-lg font-medium text-gray-500 bangla-font">জেলা</label>
                    <p className="text-xl mt-2 bangla-font">{userData?.district}</p>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <label className="text-lg font-medium text-gray-500 bangla-font">শহর</label>
                    <p className="text-xl mt-2 bangla-font">{userData?.city}</p>
                  </div>
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <label className="text-lg font-medium text-gray-500 bangla-font">রক্তের গ্রুপ</label>
                    <p className="text-xl mt-2">{userData?.bloodGroup}</p>
                  </div>
                </div>
              </div>

              {userData?.lastDonateDate && (
                <div className="mb-8 bg-gray-50 p-6 rounded-xl">
                  <label className="text-lg font-medium text-gray-500 bangla-font">
                    সর্বশেষ রক্তদানের তারিখ
                  </label>
                  <p className="text-xl mt-2 bangla-font">
                    {formatDate(userData.lastDonateDate)}
                  </p>
                </div>
              )}

              <div className="flex space-x-4">
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-red-500 text-white px-8 py-4 rounded-xl font-semibold hover:bg-red-600 transition-colors bangla-font text-lg"
                >
                  প্রোফাইল এডিট করুন
                </button>
                <button
                  onClick={() => deleteUserAccount(currentUser.uid)}
                  className="bg-gray-500 text-white px-8 py-4 rounded-xl font-semibold hover:bg-gray-600 transition-colors bangla-font text-lg"
                >
                  একাউন্ট ডিলিট করুন
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}