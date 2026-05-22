'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Send, User, CreditCard, ChevronRight, Search, Info, CheckCircle2 } from 'lucide-react';

export default function TransfersPage() {
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    sender_account: '',
    receiver_account: '',
    amount: '',
    description: ''
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('banking/accounts/').then(res => {
      const data = res.data.results || res.data;
      setAccounts(data);
      if (data.length > 0) setFormData(prev => ({ ...prev, sender_account: data[0].id }));
    });
  }, []);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });
    try {
      await api.post('operations/transfers/', {
        sender_account: formData.sender_account,
        receiver_account: formData.receiver_account,
        amount: formData.amount,
        description: formData.description
      });
      setStatus({ type: 'success', message: 'Funds transferred successfully!' });
      setFormData({...formData, amount: '', description: '', receiver_account: ''});
    } catch (err: any) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Transfer failed. Please check details.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-8 lg:p-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Transfers</h1>
          <p className="text-slate-500 font-medium">Send money instantly to anyone, anywhere.</p>
        </div>
        <div className="flex gap-2">
           <button className="px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-200 transition">History</button>
           <button className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-200 hover:bg-blue-700 transition">External Transfer</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border">
            <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Send size={20}/></div>
              Send Money
            </h2>
            <form onSubmit={handleTransfer} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 block">Source Account</label>
                  <select
                    className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    value={formData.sender_account}
                    onChange={e => setFormData({...formData, sender_account: e.target.value})}
                  >
                    {accounts.map((acc: any) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.account_type} (****{acc.account_number.slice(-4)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 block">Amount ($)</label>
                  <input
                    type="number"
                    className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 block">Recipient Account ID</label>
                <div className="relative">
                   <input
                    type="text"
                    className="w-full p-4 pl-12 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="Enter ID (e.g. 2)"
                    value={formData.receiver_account}
                    onChange={e => setFormData({...formData, receiver_account: e.target.value})}
                    required
                  />
                  <Search className="absolute left-4 top-4 text-slate-400" size={20}/>
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 block">Reference / Description</label>
                <input
                  type="text"
                  className="w-full p-4 bg-slate-50 border-none rounded-2xl font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none transition"
                  placeholder="What's this for?"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>

              <button
                disabled={loading}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-slate-800 transition shadow-xl shadow-slate-200 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Confirm Transfer'}
              </button>

              {status.message && (
                <div className={`p-4 rounded-2xl flex items-center gap-3 ${status.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                   {status.type === 'error' ? <Info size={20}/> : <CheckCircle2 size={20}/>}
                   <span className="text-sm font-bold">{status.message}</span>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="space-y-8">
           <section className="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-100 relative overflow-hidden">
              <h3 className="text-xl font-bold mb-2 relative z-10">Smart Recurring</h3>
              <p className="text-sm text-blue-100 mb-6 relative z-10 font-medium">Schedule your rent or bills and never miss a payment again.</p>
              <button className="bg-white text-blue-600 px-6 py-3 rounded-2xl text-xs font-black uppercase relative z-10">Setup Now</button>
              <div className="absolute bottom-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
           </section>

           <section className="bg-white p-8 rounded-[2.5rem] border shadow-sm">
              <h3 className="text-lg font-bold mb-6">Quick Contacts</h3>
              <div className="space-y-4">
                 {[
                   {name: 'Alice Smith', id: '2', color: 'bg-purple-100 text-purple-600'},
                   {name: 'Bob Johnson', id: '3', color: 'bg-orange-100 text-orange-600'},
                   {name: 'Emma Wilson', id: '4', color: 'bg-pink-100 text-pink-600'}
                 ].map(contact => (
                    <div key={contact.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl cursor-pointer transition border border-transparent hover:border-slate-100">
                       <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${contact.color}`}>
                             {contact.name[0]}
                          </div>
                          <div>
                             <p className="text-sm font-bold text-slate-800">{contact.name}</p>
                             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">ID: {contact.id}</p>
                          </div>
                       </div>
                       <ChevronRight size={16} className="text-slate-300" />
                    </div>
                 ))}
              </div>
              <button className="w-full mt-6 py-3 bg-slate-50 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-100 transition">Add Contact</button>
           </section>
        </div>
      </div>
    </div>
  );
}
