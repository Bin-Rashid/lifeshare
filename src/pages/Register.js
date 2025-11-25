import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { storage } from '../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function Register() {
  const { signup, login, currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    age: '',
    phone: '',
    city: '',
    district: '',
    lastDonateDate: '',
    bloodGroup: ''
  });

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
        navigate('/profile');
      } else {
        let photoURL = '';
        
        if (image) {
          const imageRef = ref(storage, `profilePictures/${Date.now()}_${image.name}`);
          const snapshot = await uploadBytes(imageRef, image);
          photoURL = await getDownloadURL(snapshot.ref);
        }

        await signup(formData.email, formData.password, {
          fullName: formData.fullName,
          age: parseInt(formData.age),
          phone: formData.phone,
          city: formData.city,
          district: formData.district,
          lastDonateDate: formData.lastDonateDate ? new Date(formData.lastDonateDate) : null,
          bloodGroup: formData.bloodGroup,
          photoURL: photoURL
        });
        
        navigate('/profile');
      }
    } catch (error) {
      setError(error.message);
    }
    
    setLoading(false);
  };

  if (currentUser) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md mx-auto">
          <h2 className="text-2xl font-bold mb-4 bangla-font text-green-600">আপনি ইতিমধ্যে লগইন আছেন</h2>
          <Link to="/profile" className="text-red-500 hover:underline bangla-font text-lg">
            আপনার প্রোফাইল দেখুন
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-4xl font-bold text-center mb-8 bangla-font text-red-600">
          {isLogin ? 'লগইন করুন' : 'রক্তদাতা হিসেবে রেজিস্টার করুন'}
        </h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6 text-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <>
              {/* Profile Picture Upload */}
              <div className="text-center">
                <label className="block text-lg font-medium text-gray-700 mb-4 bangla-font">
                  প্রোফাইল ছবি
                </label>
                <div className="flex items-center justify-center space-x-6">
                  <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden border-4 border-red-200">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-gray-500 text-4xl">📷</span>
                    )}
                  </div>
                  <div>
                    <label className="bg-red-500 text-white px-6 py-3 rounded-xl cursor-pointer hover:bg-red-600 transition-colors bangla-font text-lg">
                      ছবি নির্বাচন
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Personal Information */}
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
                    required
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                    placeholder="আপনার পূর্ণ নাম লিখুন"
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
                    required
                    min="18"
                    max="65"
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                    placeholder="আপনার বয়স"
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
                    required
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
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
                    required
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                    placeholder="01XXXXXXXXX"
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
                    required
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                    placeholder="আপনার জেলা"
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
                    required
                    className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                    placeholder="আপনার শহর"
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
                  className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                />
                <p className="text-sm text-gray-500 mt-2 bangla-font">
                  যদি আপনি আগে কখনো রক্ত না দিয়ে থাকেন, তবে এই ফিল্ডটি খালি রাখুন
                </p>
              </div>
            </>
          )}

          {/* Email and Password */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                ইমেইল
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-lg font-medium text-gray-700 mb-3 bangla-font">
                পাসওয়ার্ড
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength="6"
                className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-lg"
                placeholder="অন্তত ৬ অক্ষরের পাসওয়ার্ড"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-500 text-white py-4 rounded-xl font-semibold hover:bg-red-600 transition-colors disabled:opacity-50 bangla-font text-xl shadow-lg"
          >
            {loading ? 'প্রসেসিং...' : (isLogin ? 'লগইন করুন' : 'রেজিস্টার করুন')}
          </button>
        </form>

        <div className="text-center mt-8">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-red-500 hover:underline bangla-font text-lg"
          >
            {isLogin ? 'নতুন একাউন্ট তৈরি করুন' : 'ইতিমধ্যে একাউন্ট আছে? লগইন করুন'}
          </button>
        </div>

        {!isLogin && (
          <div className="mt-6 p-4 bg-blue-50 rounded-xl">
            <p className="text-blue-800 bangla-font text-lg text-center">
              💡 আপনার ইমেইল শুধুমাত্র লগইনের জন্য ব্যবহৃত হবে এবং অন্য কোথাও দেখানো হবে না
            </p>
          </div>
        )}
      </div>
    </div>
  );
}