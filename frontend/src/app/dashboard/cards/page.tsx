'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { CreditCard, Shield, Plus, MoreVertical, Eye, EyeOff } from 'lucide-react';

export default function CardsPage() {
  const [cards, setCards] = useState([]);
  const [showNumbers, setShowNumbers] = useState({});

  useEffect(() => {
    api.get('banking/cards/').then(res => {
      setCards(res.data.results || res.data);
    });
  }, []);

  const toggleFreeze = async (id: number) => {
    try {
      const res = await api.post(`banking/cards/${id}/toggle_freeze/`);
      setCards(cards.map((c: any) => c.id === id ? { ...c, is_frozen: res.data.status === 'frozen' } : c));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleNumber = (id: number) => {
    setShowNumbers((prev: any) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold">My Cards</h1>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition">
          <Plus size={20}/> New Card
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {cards.map((card: any) => (
          <div key={card.id} className="space-y-6">
            {/* Card UI */}
            <div className={`aspect-[1.6/1] rounded-[2rem] p-8 text-white relative overflow-hidden transition-all duration-500 shadow-2xl ${card.is_frozen ? 'bg-slate-800 grayscale' : 'bg-gradient-to-br from-blue-600 to-indigo-900'}`}>
              <div className="flex justify-between items-start relative z-10">
                <span className="text-xl font-bold italic">NeoBank</span>
                <CreditCard className="opacity-50" size={32}/>
              </div>

              <div className="mt-auto pt-10 relative z-10">
                <p className="text-xl tracking-[0.2em] font-mono mb-6">
                  {showNumbers[card.id] ? card.card_number.replace(/(.{4})/g, '$1 ') : `**** **** **** ${card.card_number.slice(-4)}`}
                </p>
                <div className="flex gap-10 text-sm opacity-80 font-mono">
                  <div>
                    <p className="text-[10px] uppercase mb-1">Expiry</p>
                    <p>{card.expiry_date.slice(5,7)}/{card.expiry_date.slice(2,4)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase mb-1">CVV</p>
                    <p>{showNumbers[card.id] ? card.cvv : '***'}</p>
                  </div>
                </div>
              </div>

              {/* Decorative circles */}
              <div className="absolute bottom-[-40px] right-[-40px] w-48 h-48 bg-white/10 rounded-full"></div>
              <div className="absolute top-[-20px] right-20 w-24 h-24 bg-blue-400/20 rounded-full"></div>
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-3xl border shadow-sm space-y-2">
              <button
                onClick={() => toggleNumber(card.id)}
                className="w-full flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    {showNumbers[card.id] ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </div>
                  <span className="font-medium">{showNumbers[card.id] ? 'Hide' : 'Show'} Details</span>
                </div>
              </button>
              <button
                onClick={() => toggleFreeze(card.id)}
                className="w-full flex items-center justify-between p-3 hover:bg-slate-50 rounded-xl transition"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${card.is_frozen ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                    <Shield size={18}/>
                  </div>
                  <span className="font-medium">{card.is_frozen ? 'Unfreeze Card' : 'Freeze Card'}</span>
                </div>
                {card.is_frozen && <span className="text-[10px] bg-red-100 text-red-600 px-2 py-1 rounded-full font-bold uppercase">Frozen</span>}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
