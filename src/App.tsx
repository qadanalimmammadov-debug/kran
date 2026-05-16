import { CraneSimulation } from './components/CraneSimulation';
import { motion } from 'motion/react';
import { Settings, Shield, Activity, HardHat, Gauge, LogOut, User as UserIcon, Trophy, Medal } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { AuthModal } from './components/AuthModal';
import { Leaderboard } from './components/Leaderboard';
import { doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './lib/firebase';

export default function App() {
  const [resetKey, setResetKey] = useState(0);
  const { user, profile, logout } = useAuth();

  const handleReset = () => setResetKey(prev => prev + 1);

  const handleScore = async () => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userRef, {
        totalCargoMoved: increment(1),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-neutral-950 industrial-grid">
      <AuthModal />
      
      {/* Top Navbar */}
      <header className="h-14 border-bottom border-neutral-800 flex items-center justify-between px-6 bg-neutral-900/50 backdrop-blur-md z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-industrial-yellow rotate-45 flex items-center justify-center">
                <span className="text-black font-black text-xs -rotate-45">K</span>
             </div>
             <span className="font-black text-xl tracking-tighter uppercase italic">KRAN <span className="text-industrial-yellow">SIM v1.1</span></span>
          </div>
          <div className="h-6 w-px bg-neutral-700" />
          <nav className="flex items-center gap-6 text-[10px] uppercase font-bold tracking-[0.2em]">
            <button className="text-industrial-yellow border-b-2 border-industrial-yellow pb-1">Control</button>
            <button className="text-neutral-500 hover:text-neutral-300 transition-colors">Safety</button>
          </nav>
        </div>

        <div className="flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-3 pr-4 border-r border-neutral-800">
               <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-neutral-200 uppercase tracking-tight">{profile?.username || 'Operator'}</span>
                  <span className="text-[9px] font-mono text-industrial-yellow">RANK: {profile?.totalCargoMoved || 0} MV</span>
               </div>
               {user.photoURL ? (
                 <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-neutral-700" referrerPolicy="no-referrer" />
               ) : (
                 <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center border border-neutral-700">
                   <UserIcon className="w-4 h-4 text-neutral-500" />
                 </div>
               )}
               <button onClick={logout} className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-all cursor-pointer">
                  <LogOut className="w-4 h-4" />
               </button>
            </div>
          ) : (
             <div className="text-[10px] uppercase font-bold text-neutral-500 animate-pulse">Waiting for Clearance...</div>
          )}

          <div className="flex items-center gap-4 text-neutral-500">
            <div className="flex items-center gap-2">
               <Activity className="w-4 h-4 text-green-500" />
               <span className="text-[10px] font-mono">LINK_OK</span>
            </div>
            <Settings className="w-4 h-4 hover:text-white cursor-pointer transition-colors" />
          </div>
        </div>
      </header>

      {/* Main UI Layout */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Status */}
        <aside className="w-64 border-r border-neutral-800 flex flex-col bg-neutral-900/30">
          <div className="p-6 flex flex-col gap-8 h-full overflow-y-auto">
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500 mb-4 flex items-center gap-2">
                <HardHat className="w-3 h-3" /> Safety Status
              </h2>
              <div className="space-y-3">
                <StatusItem label="Wind Velocity" value="12 km/h" status="safe" />
                <StatusItem label="Center Gravity" value="Optimal" status="safe" />
                <StatusItem label="Load Balance" value="84%" status="warning" />
              </div>
            </section>

            <section className="flex-1">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500 mb-4 flex items-center gap-2">
                <Trophy className="w-3 h-3" /> Global Rankings
              </h2>
              <Leaderboard />
            </section>
          </div>
          
          <div className="p-4 border-t border-neutral-800">
             <div className="bg-industrial-yellow/5 border border-industrial-yellow/20 p-3 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                   <div className="w-2 h-2 rounded-full bg-industrial-yellow animate-pulse" />
                   <span className="text-[10px] font-bold text-industrial-yellow uppercase">System Alert</span>
                </div>
                <p className="text-[10px] text-neutral-400 leading-relaxed font-mono">
                  RELOCATE CARGO TO DROP ZONE B TO SCORE.
                </p>
             </div>
          </div>
        </aside>

        {/* Center Canvas */}
        <div className="flex-1 relative overflow-hidden bg-black">
           <CraneSimulation resetTrigger={resetKey} onScore={handleScore} />
        </div>

        {/* Right Sidebar - Telemetry */}
        <aside className="w-72 border-l border-neutral-800 flex flex-col bg-neutral-900/30 p-6">
           <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500 mb-6">Real-time Telemetry</h2>
           
           <div className="space-y-6">
              <TelemetryValue label="Winch Tension" value={`${(44.2 + Math.random()).toFixed(1)} kN`} unit="KN" trend="up" />
              <TelemetryValue label="Motor Torque" value="892 Nm" unit="NM" trend="stable" />
              <TelemetryValue label="Power Draw" value="12.4 kW" unit="KW" trend="down" />
              
              <div className="h-px bg-neutral-800 my-4" />
              
              <div className="space-y-4">
                 <div>
                    <div className="flex justify-between text-[10px] uppercase font-mono mb-1 text-neutral-500">
                       <span>Hydraulic Res</span>
                       <span>72%</span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '72%' }}
                        className="h-full bg-blue-500" 
                       />
                    </div>
                 </div>
                 <div>
                    <div className="flex justify-between text-[10px] uppercase font-mono mb-1 text-neutral-500">
                       <span>Battery Module</span>
                       <span>94%</span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                       <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '94%' }}
                        className="h-full bg-green-500" 
                       />
                    </div>
                 </div>
              </div>
           </div>

           <div className="mt-auto pt-6">
              <div className="flex gap-2">
                 <button className="flex-1 bg-neutral-800 hover:bg-neutral-700 h-10 rounded text-[10px] uppercase font-bold tracking-widest transition-colors cursor-pointer">E-Stop</button>
                 <button 
                  onClick={handleReset}
                  className="flex-1 bg-industrial-yellow hover:bg-yellow-500 h-10 rounded text-[10px] uppercase font-bold text-black tracking-widest transition-colors cursor-pointer"
                 >
                   Reset
                 </button>
              </div>
           </div>
        </aside>
      </main>

      {/* Bottom Footer Details */}
      <footer className="h-8 border-t border-neutral-800 flex items-center justify-between px-6 bg-neutral-950 font-mono text-[9px] text-neutral-600 uppercase tracking-widest">
        <div className="flex gap-8">
           <span>AZER-IND-MACHINES.LTD</span>
           <span>LAT: 40.4093° N, LONG: 49.8671° E</span>
        </div>
        <div className="flex gap-4">
           <span>OPERATOR: {profile?.username || 'ANONYMOUS'}</span>
           <span>STATUS: {user ? 'IDENTIFIED' : 'PENDING'}</span>
        </div>
      </footer>
    </div>
  );
}

function StatusItem({ label, value, status }: { label: string, value: string, status: 'safe' | 'warning' | 'danger' }) {
  const statusColor = {
    safe: 'bg-green-500',
    warning: 'bg-industrial-yellow',
    danger: 'bg-red-500'
  }[status];

  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] text-neutral-400 font-medium">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono font-bold">{value}</span>
        <div className={`w-1.5 h-1.5 rounded-full ${statusColor}`} />
      </div>
    </div>
  );
}

function TelemetryValue({ label, value, unit, trend }: { label: string, value: string, unit: string, trend: 'up' | 'down' | 'stable' }) {
  return (
    <div>
       <div className="text-[10px] uppercase text-neutral-500 mb-1">{label}</div>
       <div className="flex items-baseline gap-2">
          <span className="text-2xl font-black font-mono tracking-tighter">{value.split(' ')[0]}</span>
          <span className="text-[10px] font-bold text-neutral-600">{unit}</span>
          <div className="ml-auto text-[10px] font-mono">
             {trend === 'up' && <span className="text-green-500">▲</span>}
             {trend === 'down' && <span className="text-red-500">▼</span>}
             {trend === 'stable' && <span className="text-neutral-600">■</span>}
          </div>
       </div>
    </div>
  );
}
