'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Target, Plus, CheckCircle } from 'lucide-react';

export default function SavingsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('banking/savings/').then(res => {
      setGoals(res.data.results || res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Saving Goals</h1>
        <button className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition">
          <Plus size={20}/> New Goal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal: any) => (
          <div key={goal.id} className="bg-white p-6 rounded-3xl shadow-sm border relative">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                <Target size={24}/>
              </div>
              {goal.is_completed && <CheckCircle className="text-green-500" size={24}/>}
            </div>
            <h3 className="text-xl font-bold mb-1">{goal.name}</h3>
            <p className="text-slate-500 text-sm mb-6">Target: ${goal.target_amount}</p>

            <div className="mb-2 flex justify-between text-sm">
              <span className="font-bold text-blue-600">${goal.current_amount}</span>
              <span className="text-slate-400">
                {Math.round((goal.current_amount / goal.target_amount) * 100)}%
              </span>
            </div>
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-1000"
                style={{ width: `${(goal.current_amount / goal.target_amount) * 100}%` }}
              ></div>
            </div>

            <p className="mt-4 text-xs text-slate-400">Deadline: {goal.deadline || 'No deadline'}</p>
          </div>
        ))}

        {goals.length === 0 && !loading && (
          <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border-2 border-dashed">
            <p className="text-slate-500">No saving goals yet. Start small, dream big!</p>
          </div>
        )}
      </div>
    </div>
  );
}
