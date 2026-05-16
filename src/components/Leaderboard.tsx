import React, { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Trophy, Medal, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LeaderboardUser {
  userId: string;
  username: string;
  photoURL: string;
  totalCargoMoved: number;
}

export const Leaderboard: React.FC = () => {
  const [leaders, setLeaders] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      orderBy('totalCargoMoved', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => doc.data() as LeaderboardUser);
      setLeaders(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return unsubscribe;
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <div className="w-8 h-8 border-4 border-industrial-yellow border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <AnimatePresence>
        {leaders.map((user, index) => (
          <motion.div
            key={user.userId}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className={`flex items-center gap-4 p-3 rounded-lg border transition-all ${
              index === 0 ? 'bg-industrial-yellow/10 border-industrial-yellow/30 shadow-[0_0_15px_rgba(250,204,21,0.1)]' : 'bg-neutral-900/50 border-neutral-800'
            }`}
          >
            <div className="flex items-center justify-center w-8 font-mono font-black text-neutral-500">
              {index === 0 && <Trophy className="w-5 h-5 text-industrial-yellow" />}
              {index === 1 && <Medal className="w-5 h-5 text-neutral-300" />}
              {index === 2 && <Medal className="w-5 h-5 text-amber-700" />}
              {index > 2 && index + 1}
            </div>

            <div className="relative">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.username} className="w-8 h-8 rounded-full border border-neutral-700" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center border border-neutral-700">
                  <UserIcon className="w-4 h-4 text-neutral-500" />
                </div>
              )}
              {index === 0 && (
                 <div className="absolute -top-1 -right-1 w-3 h-3 bg-industrial-yellow rounded-full flex items-center justify-center animate-pulse shadow-[0_0_8px_#facc15]">
                    <div className="w-1 h-1 bg-black rounded-full" />
                 </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold truncate text-neutral-200 uppercase tracking-tight">
                {user.username}
              </div>
              <div className="text-[10px] text-neutral-500 font-mono">
                PTS: {user.totalCargoMoved}
              </div>
            </div>

            <div className="flex flex-col items-end">
               <div className="text-[10px] font-black text-industrial-yellow">{user.totalCargoMoved.toLocaleString()}</div>
               <div className="text-[8px] text-neutral-600 uppercase font-mono">Units</div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {leaders.length === 0 && (
        <div className="text-center py-8 border border-dashed border-neutral-800 rounded-lg text-neutral-600 text-[10px] uppercase font-mono">
          Waiting for operators...
        </div>
      )}
    </div>
  );
};
