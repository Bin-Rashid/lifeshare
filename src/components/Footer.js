import React, { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function Footer() {
  const [whatsappNumber, setWhatsappNumber] = useState('');

  useEffect(() => {
    fetchWhatsappNumber();
  }, []);

  const fetchWhatsappNumber = async () => {
    try {
      const docRef = doc(db, 'settings', 'whatsapp');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setWhatsappNumber(docSnap.data().number);
      }
    } catch (error) {
      console.error('Error fetching WhatsApp number:', error);
    }
  };

  const openWhatsApp = () => {
    if (whatsappNumber) {
      const url = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}`;
      window.open(url, '_blank');
    } else {
      alert('হোয়াটসঅ্যাপ নম্বর সেট আপ করা হয়নি। এডমিনকে যোগাযোগ করুন।');
    }
  };

  return (
    <footer className="bg-gray-800 text-white py-8 mt-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row justify-between items-center space-y-6 lg:space-y-0">
          <div className="text-center lg:text-left">
            <p className="bangla-font text-xl">সাদাকাহ ফান্ড দ্বারা পরিচালিত একটি কার্যক্রম</p>
            <p className="text-gray-400 text-lg mt-2">A initiative powered by Sadaqah Fund</p>
          </div>
          
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2 bangla-font">লাইফশেয়ার</h3>
            <p className="text-gray-400 text-lg">রক্তদান করুন, জীবন বাঁচান</p>
          </div>

          <button
            onClick={openWhatsApp}
            className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-full flex items-center space-x-3 transition-all transform hover:scale-105 shadow-lg"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893c0-3.189-1.248-6.189-3.515-8.444"/>
            </svg>
            <span className="bangla-font text-lg">হোয়াটসঅ্যাপ</span>
          </button>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-lg">
            &copy; {new Date().getFullYear()} LifeShare. All rights reserved.
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Built with ❤️ for the community
          </p>
        </div>
      </div>
    </footer>
  );
}