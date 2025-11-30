
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTime } from '../hooks/useTime';
import ThemeBackground from './ThemeBackground';
import { Tab, TimePhase } from '../types';
import TodoList from './TodoList';
import Ledger from './Ledger';
import { ListTodo, Wallet, ChevronDown } from 'lucide-react';

const TimeCapsule: React.FC = () => {
  const { time, phase } = useTime();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.TODO);
  const [todoCount, setTodoCount] = useState(0);
  const [dailySpend, setDailySpend] = useState(0);
  
  const handleMouseLeave = () => {
    // Check if user is currently typing in an input
    const activeElement = document.activeElement;
    const isInputFocused = activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement;

    if (isInputFocused) {
      return; // Do not collapse if typing
    }

    setIsExpanded(false);
    
    // Reset to TODO tab after collapse animation (500ms)
    // This ensures next time it opens, it starts at the Todo list
    setTimeout(() => {
      setActiveTab(Tab.TODO);
    }, 500);
  };

  const isDark = phase === TimePhase.NIGHT;
  const textColor = isDark ? 'text-white' : 'text-slate-800';
  const subTextColor = isDark ? 'text-white/60' : 'text-slate-500';

  return (
    <motion.div
      drag
      dragMomentum={false}
      layout
      onMouseLeave={handleMouseLeave}
      onDoubleClick={() => setIsExpanded(true)}
      initial={{ width: 220, height: 64, borderRadius: 32 }}
      animate={{
        width: isExpanded ? 360 : 220,
        height: isExpanded ? 480 : 64,
        borderRadius: isExpanded ? 24 : 32,
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="relative shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden cursor-pointer"
      style={{ 
        position: 'absolute', 
        top: '20%', 
        left: 'calc(50% - 110px)', // Center horizontally initially
        zIndex: 50 
      }}
    >
      {/* Background Layer */}
      <ThemeBackground phase={phase} isExpanded={isExpanded} />

      {/* Content Layer */}
      <div className="relative z-10 w-full h-full flex flex-col">
        
        {/* Header / Capsule View */}
        <motion.div 
          layout="position" 
          className="h-16 flex items-center justify-between px-5 w-full shrink-0"
        >
          {/* Added pl-10 to avoid overlap with the Sun/Moon icon positioned at left-4 */}
          <div className="flex flex-col pl-10 pt-1">
            <span className={`text-[10px] font-bold uppercase tracking-widest ${subTextColor}`}>
              {phase}
            </span>
            <span className={`text-xl font-bold font-mono leading-none ${textColor}`}>
              {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!isExpanded ? (
              <motion.div
                key="summary"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-end"
              >
                <div className={`text-xs font-medium ${subTextColor}`}>To-Do</div>
                <div className={`text-sm font-bold ${textColor}`}>{todoCount} remaining</div>
              </motion.div>
            ) : (
              <motion.div
                key="tabs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-2"
              >
                 {/* Custom Tab Switcher */}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Expanded Content Area */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col px-5 pb-5 overflow-hidden"
            >
              {/* Tab Navigation */}
              <div className={`flex p-1 mb-4 rounded-xl ${isDark ? 'bg-black/20' : 'bg-white/40'}`}>
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveTab(Tab.TODO); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all
                    ${activeTab === Tab.TODO 
                      ? (isDark ? 'bg-white/10 text-white shadow-sm' : 'bg-white text-slate-800 shadow-sm') 
                      : (isDark ? 'text-white/40 hover:text-white/60' : 'text-slate-500 hover:text-slate-700')
                    }
                  `}
                >
                  <ListTodo size={16} /> To-Do
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveTab(Tab.LEDGER); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all
                    ${activeTab === Tab.LEDGER 
                      ? (isDark ? 'bg-white/10 text-white shadow-sm' : 'bg-white text-slate-800 shadow-sm') 
                      : (isDark ? 'text-white/40 hover:text-white/60' : 'text-slate-500 hover:text-slate-700')
                    }
                  `}
                >
                  <Wallet size={16} /> Ledger
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-hidden relative" onMouseDown={(e) => e.stopPropagation()}>
                {/* Note: onMouseDown stopPropagation prevents dragging when interacting with inputs */}
                
                {activeTab === Tab.TODO ? (
                  <TodoList phase={phase} onUpdateCount={setTodoCount} />
                ) : (
                  <Ledger phase={phase} onUpdateTotal={setDailySpend} />
                )}
              </div>

              {/* Footer Summary */}
              <div className={`mt-2 pt-3 border-t flex justify-between items-center text-xs
                 ${isDark ? 'border-white/10 text-white/40' : 'border-slate-200 text-slate-400'}
              `}>
                <span>TimeCapsule v1.1</span>
                {activeTab === Tab.LEDGER && <span>Today: ¥{dailySpend}</span>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interaction Hint (Only shows when hovered but not fully expanded) */}
        {!isExpanded && (
          <motion.div 
            className="absolute bottom-1 left-0 w-full flex justify-center"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
          >
            <ChevronDown size={14} className={isDark ? 'text-white/50' : 'text-slate-400'} />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default TimeCapsule;
