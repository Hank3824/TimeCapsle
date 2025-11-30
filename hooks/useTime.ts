import { useState, useEffect } from 'react';
import { TimePhase } from '../types';

export const useTime = () => {
  const [time, setTime] = useState(new Date());
  const [phase, setPhase] = useState<TimePhase>(TimePhase.DAY);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now);

      const hour = now.getHours();
      
      if (hour >= 6 && hour < 11) {
        setPhase(TimePhase.MORNING);
      } else if (hour >= 11 && hour < 17) {
        setPhase(TimePhase.DAY);
      } else if (hour >= 17 && hour < 19) {
        setPhase(TimePhase.EVENING);
      } else {
        setPhase(TimePhase.NIGHT);
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  return { time, phase };
};