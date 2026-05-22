'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import {
  Wallet, CreditCard, ArrowUpRight, ArrowDownLeft,
  History, PieChart, TrendingUp, Bell, Heart, Shield, AlertCircle
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, LineChart, Line
} from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [accRes, transRes, summaryRes] = await Promise.all([
          api.get('banking/accounts/'),
          api.get('operations/transactions/'),
          api.get('security/analytics/dashboard_summary/')
        ]);
        setAccounts(accRes.data.results || accRes.data);
        setTransactions((transRes.data.results || transRes.data).slice(0, 5));
        setSummary(summaryRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  const totalBalance = accounts.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r p-8 hidden lg:flex flex-col">
        <div className="text-3xl font-black text-blue-600 mb-12 tracking-tighter italic">NEO.</div>
        <nav className="space-y-2 flex-1">
          <NavItem icon={<Wallet size={20}/>} label="Dashboard" active />
          <NavItem icon={<CreditCard size={20}/>} label="My Cards" href="/dashboard/cards" />
          <NavItem icon={<ArrowUpRight size={20}/>} label="Transfers" href="/dashboard/transfers" />
          <NavItem icon={<TrendingUp size={20}/>} label="Savings" href="/dashboard/savings" />
          <NavItem icon={<PieChart size={20}/>} label="Analytics" />
          <NavItem icon={<Bell size={20}/>} label="Notifications" />
        </nav>
        <div className="mt-auto p-4 bg-slate-900 rounded-3xl text-white">
          <p className="text-xs text-slate-400 mb-1 font-bold uppercase">Pro Plan</p>
          <p className="text-sm font-bold mb-3">Unlock Premium Cards</p>
          <button className="w-full bg-blue-600 py-2 rounded-xl text-xs font-bold">Upgrade Now</button>
        </div>
      </aside>

      <main className="flex-1 p-8 lg:p-12 max-w-7xl mx-auto w-full">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Hello, {user?.username || 'User'}!</h1>
            <p className="text-slate-500 font-medium">Your financial health is looking <span className="text-green-500">excellent</span> today.</p>
          </div>
          <div className="flex gap-4">
             <button className="p-3 bg-white border rounded-2xl shadow-sm hover:bg-slate-50 transition relative">
                <Bell size={20} className="text-slate-600"/>
                <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full"></span>
             </button>
             <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200">
               {user?.username?.[0]?.toUpperCase() || 'U'}
             </div>
          </div>
        </header>

        {/* Top Section: Health & Prediction */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-10">
          <div className="lg:col-span-2 bg-slate-900 rounded-[2.5rem] p-8 text-white flex flex-col justify-between relative overflow-hidden shadow-2xl shadow-slate-300">
             <div className="relative z-10">
                <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-1">Total Assets</p>
                <h2 className="text-5xl font-black mb-6">${totalBalance.toLocaleString()}</h2>
                <div className="flex gap-2">
                   <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-bold">+2.4% this month</span>
                </div>
             </div>
             <div className="mt-8 flex items-center gap-4 relative z-10">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
                   <Shield className="text-blue-400" size={24}/>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed max-w-[200px]">Your accounts are protected by bank-grade encryption and AI fraud monitoring.</p>
             </div>
             <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-blue-600/20 rounded-full blur-3xl"></div>
          </div>

          <div className="bg-white rounded-[2.5rem] p-8 border shadow-sm flex flex-col justify-between">
             <div>
                <div className="flex justify-between items-center mb-4">
                   <Heart className="text-red-500" size={24} fill="currentColor"/>
                   <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Health Score</span>
                </div>
                <h3 className="text-4xl font-black text-slate-900">{summary?.health_score || 85}</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">Top 5% of users in your region</p>
             </div>
             <div className="w-full bg-slate-100 h-2 rounded-full mt-6 overflow-hidden">
                <div className="bg-green-500 h-full w-[85%] rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
             </div>
          </div>

          <div className="bg-blue-50 rounded-[2.5rem] p-8 flex flex-col justify-between">
             <div>
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-4 italic">Next Month Est.</p>
                <h3 className="text-3xl font-black text-slate-900">-${summary?.predicted_next_month || '2,450'}</h3>
                <p className="text-xs text-slate-500 mt-2 font-medium">Based on your spending patterns</p>
             </div>
             <div className="flex -space-x-2 mt-6">
                {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200"></div>)}
                <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[10px] text-white font-bold">+12</div>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
             {/* Accounts list */}
             <section>
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-xl font-bold text-slate-900">My Accounts</h3>
                   <button className="text-blue-600 font-bold text-sm">View All</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {accounts.map(acc => (
                      <div key={acc.id} className="bg-white p-6 rounded-3xl border shadow-sm hover:shadow-md transition cursor-pointer group">
                         <div className="flex justify-between mb-4">
                            <div className="p-2 bg-slate-100 rounded-xl group-hover:bg-blue-100 transition">
                               <Wallet size={20} className="text-slate-600 group-hover:text-blue-600"/>
                            </div>
                            <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-50 px-2 py-1 rounded-md">{acc.account_type}</span>
                         </div>
                         <h4 className="text-2xl font-black text-slate-900">${parseFloat(acc.balance).toLocaleString()}</h4>
                         <p className="text-xs text-slate-400 mt-1 font-mono tracking-widest">**** {acc.account_number.slice(-4)}</p>
                      </div>
                   ))}
                </div>
             </section>

             {/* Chart */}
             <section className="bg-white p-8 rounded-[2.5rem] border shadow-sm">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-xl font-bold">Spending Analysis</h3>
                   <select className="bg-slate-50 border-none rounded-xl text-xs font-bold p-2 outline-none">
                      <option>This Month</option>
                      <option>Last 3 Months</option>
                   </select>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary?.spending_by_category || []}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                        cursor={{fill: '#f8fafc'}}
                      />
                      <Bar dataKey="total" radius={[8, 8, 8, 8]} barSize={40}>
                        {(summary?.spending_by_category || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'][index % 5]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
             </section>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-8">
             {/* Smart Assistant */}
             <section className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-8 text-white shadow-xl shadow-blue-100">
                <div className="flex items-center gap-2 mb-6">
                   <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                      <AlertCircle size={16}/>
                   </div>
                   <span className="text-xs font-bold uppercase tracking-widest">Smart Assistant</span>
                </div>
                <p className="text-sm font-medium leading-relaxed mb-6">
                   "{summary?.advice || "Your spending in Food is slightly above average this week. Consider cooking at home to save $45."}"
                </p>
                <button className="w-full bg-white text-blue-600 py-3 rounded-2xl text-sm font-bold shadow-lg">Learn More</button>
             </section>

             {/* Recent Transactions */}
             <section className="bg-white p-8 rounded-[2.5rem] border shadow-sm">
                <h3 className="text-xl font-bold mb-6">Recent Activity</h3>
                <div className="space-y-6">
                   {transactions.map(t => (
                      <div key={t.id} className="flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-2xl ${t.amount < 0 ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
                               {t.amount < 0 ? <ArrowDownLeft size={20}/> : <ArrowUpRight size={20}/>}
                            </div>
                            <div>
                               <p className="text-sm font-bold text-slate-900 truncate max-w-[120px]">{t.description}</p>
                               <p className="text-[10px] text-slate-400 font-bold uppercase">{t.category}</p>
                            </div>
                         </div>
                         <p className={`font-black text-sm ${t.amount < 0 ? 'text-slate-900' : 'text-green-500'}`}>
                            {t.amount < 0 ? '-' : '+'}${Math.abs(parseFloat(t.amount)).toLocaleString()}
                         </p>
                      </div>
                   ))}
                   {transactions.length === 0 && <p className="text-center text-slate-400 py-4 text-sm font-medium">No activity yet</p>}
                </div>
                <button className="w-full mt-8 py-3 bg-slate-50 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-100 transition">View Statement</button>
             </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false, href = '#' }: { icon: React.ReactNode, label: string, active?: boolean, href?: string }) {
  return (
    <a href={href} className={`flex items-center gap-4 p-4 rounded-[1.25rem] transition duration-300 ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-blue-600'}`}>
      {icon}
      <span className="text-sm">{label}</span>
    </a>
  );
}
