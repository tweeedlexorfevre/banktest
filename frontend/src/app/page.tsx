import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="p-6 flex justify-between items-center bg-white shadow-sm">
        <div className="text-2xl font-bold text-blue-600">NeoBank</div>
        <div className="space-x-4">
          <Link href="/login" className="px-4 py-2 text-slate-600 hover:text-blue-600">Login</Link>
          <Link href="/register" className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition">Open Account</Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto mt-20 px-6 text-center">
        <h1 className="text-6xl font-extrabold text-slate-900 mb-6">
          Banking for the <span className="text-blue-600">Digital Age</span>
        </h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
          Manage your money, track spending, and grow your savings with our modern,
          secure, and beautiful banking platform.
        </p>
        <div className="flex justify-center gap-4">
          <div className="p-6 bg-white rounded-2xl shadow-xl w-64">
            <div className="text-blue-600 text-3xl mb-4">💳</div>
            <h3 className="font-bold mb-2">Smart Cards</h3>
            <p className="text-sm text-slate-500">Virtual and physical cards with instant control.</p>
          </div>
          <div className="p-6 bg-white rounded-2xl shadow-xl w-64">
            <div className="text-green-600 text-3xl mb-4">📊</div>
            <h3 className="font-bold mb-2">Analytics</h3>
            <p className="text-sm text-slate-500">Insights into your spending habits.</p>
          </div>
          <div className="p-6 bg-white rounded-2xl shadow-xl w-64">
            <div className="text-purple-600 text-3xl mb-4">🛡️</div>
            <h3 className="font-bold mb-2">Security</h3>
            <p className="text-sm text-slate-500">Bank-grade security and fraud protection.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
