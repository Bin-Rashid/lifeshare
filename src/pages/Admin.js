import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../contexts/AuthContext';

export default function Admin() {
  const { userData } = useAuth();
  const [users, setUsers] = useState([]);
  const [heroQuote, setHeroQuote] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchSettings();
  }, []);

  const fetchUsers = async () => {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    setUsers(usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchSettings = async () => {
    try {
      const quoteDoc = await getDoc(doc(db, 'settings', 'heroQuote'));
      if (quoteDoc.exists()) {
        setHeroQuote(quoteDoc.data().text);
      }

      const whatsappDoc = await getDoc(doc(db, 'settings', 'whatsapp'));
      if (whatsappDoc.exists()) {
        setWhatsappNumber(whatsappDoc.data().number);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      setMessage('ইউজারের রোল আপডেট করা হয়েছে');
      fetchUsers();
    } catch (error) {
      setMessage('আপডেটে সমস্যা: ' + error.message);
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm('আপনি কি নিশ্চিত এই ইউজার ডিলিট করতে চান?')) {
      try {
        await deleteDoc(doc(db, 'users', userId));
        setMessage('ইউজার ডিলিট করা হয়েছে');
        fetchUsers();
      } catch (error) {
        setMessage('ডিলিটে সমস্যা: ' + error.message);
      }
    }
  };

  const saveHeroQuote = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, 'settings', 'heroQuote'), { text: heroQuote });
      setMessage('হিরো কোট সেভ করা হয়েছে');
    } catch (error) {
      setMessage('সেভ করতে সমস্যা: ' + error.message);
    }
    setLoading(false);
  };

  const saveWhatsappNumber = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, 'settings', 'whatsapp'), { number: whatsappNumber });
      setMessage('হোয়াটসঅ্যাপ নম্বর সেভ করা হয়েছে');
    } catch (error) {
      setMessage('সেভ করতে সমস্যা: ' + error.message);
    }
    setLoading(false);
  };

  if (userData?.role !== 'admin') {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md mx-auto">
          <h2 className="text-2xl text-red-500 bangla-font">আপনার এডমিন এক্সেস নেই</h2>
          <p className="text-gray-600 mt-2 bangla-font">শুধুমাত্র এডমিনরা এই পেজ এক্সেস করতে পারবেন</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-center mb-8 bangla-font text-red-600">এডমিন প্যানেল</h1>

      {message && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl mb-6 text-lg text-center">
          {message}
        </div>
      )}

      {/* Settings Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        {/* Hero Quote Settings */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-2xl font-semibold mb-4 bangla-font text-red-600">হিরো সেকশন কোট</h2>
          <textarea
            value={heroQuote}
            onChange={(e) => setHeroQuote(e.target.value)}
            rows="4"
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 mb-4 text-lg"
            placeholder="হিরো সেকশনে দেখানোর জন্য কোট লিখুন..."
          />
          <button
            onClick={saveHeroQuote}
            disabled={loading}
            className="bg-red-500 text-white px-6 py-3 rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50 bangla-font text-lg w-full"
          >
            {loading ? 'সেভ হচ্ছে...' : 'কোট সেভ করুন'}
          </button>
        </div>

        {/* WhatsApp Settings */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-2xl font-semibold mb-4 bangla-font text-green-600">হোয়াটসঅ্যাপ নম্বর</h2>
          <input
            type="text"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 mb-4 text-lg"
            placeholder="হোয়াটসঅ্যাপ নম্বর (country code সহ)"
          />
          <button
            onClick={saveWhatsappNumber}
            disabled={loading}
            className="bg-green-500 text-white px-6 py-3 rounded-xl hover:bg-green-600 transition-colors disabled:opacity-50 bangla-font text-lg w-full"
          >
            {loading ? 'সেভ হচ্ছে...' : 'নম্বর সেভ করুন'}
          </button>
        </div>
      </div>

      {/* Users Management */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h2 className="text-3xl font-semibold mb-6 bangla-font text-center text-red-600">ইউজার ম্যানেজমেন্ট</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left bangla-font text-lg">নাম</th>
                <th className="px-6 py-4 text-left bangla-font text-lg">ইমেইল</th>
                <th className="px-6 py-4 text-left bangla-font text-lg">রোল</th>
                <th className="px-6 py-4 text-left bangla-font text-lg">জেলা</th>
                <th className="px-6 py-4 text-left bangla-font text-lg">একশন</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 bangla-font text-lg">{user.fullName}</td>
                  <td className="px-6 py-4 text-lg">{user.email}</td>
                  <td className="px-6 py-4">
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      className="p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 text-lg"
                    >
                      <option value="donor">রক্তদাতা</option>
                      <option value="admin">এডমিন</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 bangla-font text-lg">{user.district}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => deleteUser(user.id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-xl hover:bg-red-600 transition-colors bangla-font text-lg"
                    >
                      ডিলিট
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}