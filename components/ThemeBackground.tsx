
import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TimePhase } from '../types';
import { Sun, Moon, Cloud } from 'lucide-react';

interface ThemeBackgroundProps {
  phase: TimePhase;
  isExpanded: boolean;
}

const ThemeBackground: React.FC<ThemeBackgroundProps> = ({ phase, isExpanded }) => {
  // Generate random stars for night mode with full distribution
  const stars = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => {
      let top = Math.random() * 100;
      let left = Math.random() * 100;

      // Logic to prevent stars from cluttering the Time/Text area (Top-Left)
      // Approx region: top 0-25%, left 0-45%
      if (top < 25 && left < 45) {
        // Shift stars out of this zone to other areas
        if (Math.random() > 0.5) {
          left = 45 + Math.random() * 55; 
        } else {
          top = 25 + Math.random() * 75;
        }
      }

      // No bias logic here anymore - stars are distributed evenly across the remaining space

      return {
        id: i,
        top,
        left,
        size: Math.random() < 0.7 ? Math.random() * 1 + 0.5 : Math.random() * 1.5 + 1.5, // 70% small, 30% med/large
        opacity: Math.random() * 0.6 + 0.2, // 0.2 to 0.8
        delay: Math.random() * 5, 
        duration: Math.random() * 3 + 2 // 2s to 5s twinkle cycle
      };
    });
  }, []);

  // Generate meteors with wider distribution
  const meteors = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => ({
      id: i,
      top: Math.random() * 40, // Keep meteors in the upper sky (0-40%)
      left: Math.random() * 140 - 20, // Start from -20% to 120% to cover whole width
      delay: Math.random() * 15 + 2, // Random delay
      duration: 3 // Animation cycle
    }));
  }, []);

  const getGradient = () => {
    switch (phase) {
      case TimePhase.MORNING:
        return 'bg-gradient-to-br from-orange-100 via-amber-100 to-yellow-200';
      case TimePhase.DAY:
        return 'bg-gradient-to-br from-blue-300 via-sky-200 to-cyan-100';
      case TimePhase.EVENING:
        return 'bg-gradient-to-br from-indigo-300 via-purple-300 to-pink-300';
      case TimePhase.NIGHT:
        return 'bg-gradient-to-br from-slate-900 via-[#0a0a1a] to-black';
      default:
        return 'bg-gray-100';
    }
  };

  return (
    <motion.div
      layoutId="background"
      className={`absolute inset-0 w-full h-full overflow-hidden ${getGradient()}`}
      initial={false}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
    >
      <style>
        {`
          @keyframes twinkle {
            0%, 100% { opacity: 0.3; transform: scale(0.8); }
            50% { opacity: 1; transform: scale(1.2); box-shadow: 0 0 4px rgba(255, 255, 255, 0.8); }
          }
          @keyframes meteor {
            0% { transform: rotate(215deg) translateX(0); opacity: 0; }
            5% { opacity: 1; }
            10% { transform: rotate(215deg) translateX(-150px); opacity: 0; }
            100% { transform: rotate(215deg) translateX(-150px); opacity: 0; }
          }
          .star-twinkle {
            animation-name: twinkle;
            animation-timing-function: ease-in-out;
            animation-iteration-count: infinite;
          }
          .meteor-shoot {
            animation-name: meteor;
            animation-timing-function: linear;
            animation-iteration-count: infinite;
          }
        `}
      </style>

      {/* Night Phase Elements: Stars & Meteors */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${phase === TimePhase.NIGHT ? 'opacity-100' : 'opacity-0'}`}>
        {/* Stars */}
        {stars.map((star) => (
          <div
            key={`star-${star.id}`}
            className="absolute rounded-full bg-white star-twinkle"
            style={{
              top: `${star.top}%`,
              left: `${star.left}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`
            }}
          />
        ))}

        {/* Meteors */}
        {meteors.map((meteor) => (
          <div
            key={`meteor-${meteor.id}`}
            className="absolute h-px w-[80px] bg-gradient-to-r from-transparent via-white to-transparent meteor-shoot opacity-0"
            style={{
              top: `${meteor.top}%`,
              left: `${meteor.left}%`,
              transform: 'rotate(215deg)', // Apply static rotation
              animationDelay: `${meteor.delay}s`,
              animationDuration: '8s', 
            }}
          />
        ))}
      </div>

      {/* Day Phase Elements: Rainbow */}
      <div className={`absolute inset-0 pointer-events-none transition-opacity duration-1000 ${phase === TimePhase.DAY ? 'opacity-100' : 'opacity-0'}`}>
         {/* Simple CSS Rainbow arc */}
         <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full border-[16px] border-t-red-400/20 border-r-transparent border-b-transparent border-l-transparent blur-xl transform rotate-45"></div>
         <div className="absolute -top-6 -right-6 w-40 h-40 rounded-full border-[16px] border-t-yellow-400/20 border-r-transparent border-b-transparent border-l-transparent blur-xl transform rotate-45"></div>
         <div className="absolute -top-2 -right-2 w-32 h-32 rounded-full border-[16px] border-t-blue-400/20 border-r-transparent border-b-transparent border-l-transparent blur-xl transform rotate-45"></div>
         
         {/* Sun glare/rays */}
         <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-yellow-200/20 to-transparent" />
      </div>

      <AnimatePresence mode="wait">
        {phase === TimePhase.NIGHT ? (
          <motion.div
            key="moon"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="absolute top-4 left-4"
          >
            <Moon className="w-8 h-8 text-yellow-100 drop-shadow-[0_0_15px_rgba(255,255,200,0.4)]" fill="currentColor" />
          </motion.div>
        ) : (
          <motion.div
            key="sun"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="absolute top-4 left-4"
          >
            <Sun 
              className={`w-8 h-8 ${phase === TimePhase.MORNING ? 'text-orange-400' : 'text-yellow-400'} drop-shadow-[0_0_15px_rgba(255,200,50,0.6)]`} 
              fill="currentColor" 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clouds / Atmosphere */}
      <motion.div 
        className="absolute -bottom-4 -right-4 opacity-40"
        animate={{ x: [0, 15, 0] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
      >
        <Cloud className={`w-24 h-24 ${phase === TimePhase.NIGHT ? 'text-slate-600' : 'text-white'}`} fill="currentColor" />
      </motion.div>
      
      {/* Extra cloud for depth */}
      <motion.div 
        className="absolute top-10 -right-8 opacity-20"
        animate={{ x: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 12, ease: "easeInOut", delay: 1 }}
      >
        <Cloud className={`w-16 h-16 ${phase === TimePhase.NIGHT ? 'text-slate-500' : 'text-white'}`} fill="currentColor" />
      </motion.div>

    </motion.div>
  );
};

export default ThemeBackground;
