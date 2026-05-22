'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Check, X, User as UserIcon, FileText } from 'lucide-react';

export default function StaffDashboard() {
  const [kycRequests, setKycRequests] = useState([]);
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    api.get('users/kyc/').then(res => setKycRequests(res.data.results || res.data));
    api.get('operations/loans/').then(res => setLoans(res.data.results || res.data));
  }, []);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-8">Employee Workspace</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* KYC Queue */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <UserIcon className="text-blue-600"/> KYC Pending Verification
          </h2>
          <div className="space-y-4">
            {kycRequests.filter((r: any) => r.status === 'PENDING').map((req: any) => (
              <div key={req.id} className="p-4 border rounded-2xl flex justify-between items-center hover:bg-slate-50">
                <div>
                  <p className="font-bold">User #{req.user}</p>
                  <p className="text-sm text-slate-500">{req.document_type}: {req.document_number}</p>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition">
                    <Check size={20}/>
                  </button>
                  <button className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition">
                    <X size={20}/>
                  </button>
                </div>
              </div>
            ))}
            {kycRequests.filter((r: any) => r.status === 'PENDING').length === 0 && (
              <p className="text-center text-slate-400 py-10">No pending KYC requests</p>
            )}
          </div>
        </section>

        {/* Loan Applications */}
        <section className="bg-white p-6 rounded-3xl shadow-sm border">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <FileText className="text-purple-600"/> Loan Applications
          </h2>
          <div className="space-y-4">
            {loans.map((loan: any) => (
              <div key={loan.id} className="p-4 border rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-bold">${loan.amount}</p>
                    <p className="text-xs text-slate-500">{loan.purpose}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${
                    loan.status === 'PENDING' ? 'bg-orange-100 text-orange-600' :
                    loan.status === 'APPROVED' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {loan.status}
                  </span>
                </div>
                <p className="text-sm">Term: {loan.term_months} months @ {loan.interest_rate}%</p>
                {loan.status === 'PENDING' && (
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold">Approve</button>
                    <button className="flex-1 py-2 border border-slate-200 rounded-xl text-sm font-bold">Decline</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
