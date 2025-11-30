
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Transaction, TimePhase } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, Trash2 } from 'lucide-react';

interface LedgerProps {
  phase: TimePhase;
  onUpdateTotal: (total: number) => void;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088FE'];

const Ledger: React.FC<LedgerProps> = ({ phase, onUpdateTotal }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('timecapsule_ledger');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    localStorage.setItem('timecapsule_ledger', JSON.stringify(transactions));
    // Calculate daily total
    const today = new Date().setHours(0,0,0,0);
    const dailyTotal = transactions
      .filter(t => t.timestamp >= today)
      .reduce((acc, curr) => acc + curr.amount, 0);
    onUpdateTotal(dailyTotal);
  }, [transactions, onUpdateTotal]);

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category) return;

    const newTx: Transaction = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      category,
      note,
      timestamp: Date.now()
    };
    setTransactions([newTx, ...transactions]);
    setAmount('');
    setCategory('');
    setNote('');
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const isDark = phase === TimePhase.NIGHT;
  const inputClass = `w-full px-3 py-2 rounded-lg text-sm outline-none transition-colors mb-2
    ${isDark 
      ? 'bg-white/10 text-white placeholder-white/40 border border-white/20 focus:bg-white/20' 
      : 'bg-white/40 text-slate-800 placeholder-slate-500 border border-white/40 focus:bg-white/60'
    }`;

  // Process data for chart
  const data = transactions.reduce((acc, curr) => {
    const existing = acc.find(item => item.name === curr.category);
    if (existing) {
      existing.value += curr.amount;
    } else {
      acc.push({ name: curr.category, value: curr.amount });
    }
    return acc;
  }, [] as { name: string; value: number }[]);

  return (
    <div className="h-full flex flex-col">
      {/* Increased mt to 8 and height to h-48 to move inputs down and provide space */}
      <div className="flex gap-4 h-48 mb-4 mt-8">
        {/* Input Area */}
        <form onSubmit={addTransaction} className="flex-1 flex flex-col justify-center">
          <input 
            type="number" 
            placeholder="Amount (¥)" 
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className={inputClass}
          />
          <input 
            type="text" 
            placeholder="Category (Food, Transport...)" 
            value={category}
            onChange={e => setCategory(e.target.value)}
            className={inputClass}
          />
          <input 
            type="text" 
            placeholder="Note (optional)" 
            value={note}
            onChange={e => setNote(e.target.value)}
            className={inputClass}
          />
          <button 
            type="submit"
            className={`mt-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors
              ${isDark ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'}
            `}
          >
            <Plus size={14} /> Add Record
          </button>
        </form>

        {/* Chart Area */}
        <div className="flex-1 relative">
           {data.length > 0 ? (
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    innerRadius={25}
                    outerRadius={40}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '8px', 
                      backgroundColor: isDark ? '#333' : '#fff',
                      border: 'none',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' 
                    }}
                    itemStyle={{ color: isDark ? '#fff' : '#333', fontSize: '12px' }}
                  />
                </PieChart>
             </ResponsiveContainer>
           ) : (
             <div className={`flex items-center justify-center h-full text-xs ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
               No data
             </div>
           )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pr-1">
        <AnimatePresence>
          {transactions.map(tx => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              layout
              className={`group flex items-center justify-between p-2.5 rounded-lg border backdrop-blur-sm
                ${isDark 
                  ? 'bg-white/5 border-white/10' 
                  : 'bg-white/30 border-white/30'
                }
              `}
            >
              <div className="flex-1 flex justify-between items-center mr-3">
                <div>
                  <div className={`font-medium text-sm ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {tx.category}
                  </div>
                  <div className={`text-xs ${isDark ? 'text-white/50' : 'text-slate-500'}`}>
                    {tx.note || new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div className={`font-semibold ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`}>
                  -¥{tx.amount}
                </div>
              </div>
              
              <button
                onClick={() => deleteTransaction(tx.id)}
                className={`opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg
                  ${isDark ? 'hover:bg-red-500/20 text-red-300' : 'hover:bg-red-500/10 text-red-500'}
                `}
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Ledger;
