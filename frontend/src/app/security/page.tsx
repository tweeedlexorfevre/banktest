'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import {
  ShieldAlert, Activity, AlertTriangle,
  CheckCircle, Lock, Unlock
} from 'lucide-react';

export default function SecurityDashboard() {
  const [alerts, setAlerts] = useState([]);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get('security/fraud/').then(res => setAlerts(res.data.results || res.data));
    api.get('security/audit/').then(res => setLogs(res.data.results || res.data));
  }, []);

  return (
    <div className="p-8 bg-slate-900 min-h-screen text-slate-100">
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <ShieldAlert className="text-red-500" size={32}/> Security Command Center
        </h1>
        <div className="flex gap-4">
          <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Active Threats</p>
            <p className="text-2xl font-bold text-red-500">{alerts.filter((a:any) => a.status === 'PENDING').length}</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700">
            <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">System Health</p>
            <p className="text-2xl font-bold text-green-500">Normal</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Fraud Alerts */}
        <section className="lg:col-span-2 bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-700 flex justify-between items-center">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <AlertTriangle className="text-orange-500"/> Fraud Detection Alerts
            </h2>
            <button className="text-sm text-blue-400">View All</button>
          </div>
          <div className="divide-y divide-slate-700">
            {alerts.map((alert: any) => (
              <div key={alert.id} className="p-6 flex justify-between items-center hover:bg-slate-700/50 transition">
                <div className="flex gap-4">
                  <div className={`p-3 rounded-2xl ${
                    alert.risk_level === 'CRITICAL' ? 'bg-red-500/20 text-red-500' :
                    alert.risk_level === 'HIGH' ? 'bg-orange-500/20 text-orange-500' : 'bg-yellow-500/20 text-yellow-500'
                  }`}>
                    <AlertTriangle size={24}/>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold">Transaction #{alert.transaction}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        alert.risk_level === 'CRITICAL' ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {alert.risk_level}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">{alert.reason}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{new Date(alert.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-blue-600 rounded-xl text-sm font-bold">Investigate</button>
                  <button className="p-2 bg-slate-700 rounded-xl hover:bg-slate-600">
                    <Lock size={18}/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Audit Logs */}
        <section className="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-700">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Activity className="text-blue-500"/> System Audit
            </h2>
          </div>
          <div className="p-4 space-y-4">
            {logs.slice(0, 10).map((log: any) => (
              <div key={log.id} className="text-sm border-l-2 border-slate-600 pl-4 py-1">
                <p className="text-slate-300"><span className="text-blue-400 font-mono">USER_{log.user}</span> {log.action}</p>
                <p className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
