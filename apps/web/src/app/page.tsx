export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-6">
        {/* Logo and Title */}
        <div className="space-y-2">
          <h1 className="text-5xl font-bold tracking-tight">
            <span className="text-brand-cyan">Poly</span>
            <span className="text-white">Brain</span>
          </h1>
          <p className="text-xl text-slate-400">AI-Powered Polymarket Trading Assistant</p>
        </div>

        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span className="text-sm text-slate-300">System Online</span>
        </div>

        {/* Quick Stats Placeholder */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-8">
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
            <p className="text-2xl font-bold font-mono text-brand-cyan">--</p>
            <p className="text-xs text-slate-500 mt-1">Active Markets</p>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
            <p className="text-2xl font-bold font-mono text-emerald-400">--</p>
            <p className="text-xs text-slate-500 mt-1">Opportunities</p>
          </div>
          <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
            <p className="text-2xl font-bold font-mono text-amber-400">--</p>
            <p className="text-xs text-slate-500 mt-1">Avg Yield</p>
          </div>
        </div>

        {/* Coming Soon */}
        <p className="text-sm text-slate-600 mt-8">
          Dashboard coming in Story 2.4
        </p>
      </div>
    </main>
  );
}
