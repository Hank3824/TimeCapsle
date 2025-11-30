import React from 'react';
import TimeCapsule from './components/TimeCapsule';

function App() {
  return (
    <div className="relative w-screen h-screen bg-transparent overflow-hidden">
      {/* 
        In a real Electron app, the background would be transparent.
        For this web demo, we add a subtle wallpaper hint so you can see the glassmorphism effect.
      */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none"
        style={{ 
          backgroundImage: 'url("https://picsum.photos/1920/1080?blur=4")',
          filter: 'blur(10px)'
        }}
      />
      
      <div className="absolute top-4 left-4 text-slate-400 text-sm pointer-events-none z-0">
        <p>Web Preview Mode</p>
        <p>Drag the capsule to move it.</p>
        <p>Hover/Click to expand.</p>
      </div>

      <TimeCapsule />
    </div>
  );
}

export default App;