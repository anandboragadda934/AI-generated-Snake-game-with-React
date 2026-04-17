import React, { useState } from 'react';
import useMusicController, { Playlist, NowPlaying, PlayerControls } from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  const music = useMusicController(); // Using the refactored logic
  const [score, setScore] = useState(0);

  return (
    <div className="flex flex-col h-screen w-full bg-[#050005] text-white font-sans overflow-hidden scanline-container">
      {/* Logic Element */}
      {music.audioElement}

      {/* Grid Layout Container */}
      <div className="grid grid-cols-[280px_1fr_240px] grid-rows-[60px_1fr_100px] h-full gap-2 bg-[#200020] p-2">
        
        {/* Header */}
        <header className="col-span-3 bg-black flex items-center justify-between px-6 pixel-border z-10">
          <div className="flex items-center gap-4">
             <div className="text-[#00ffff] font-pixel text-lg tracking-[2px] crt-text animate-pulse">
               SYNTH//FRAGMENT_v2.0
             </div>
          </div>
          <div className="flex items-center gap-3 font-mono">
             <span className="text-[10px] uppercase bg-[#ff00ff]/10 text-[#ff00ff] px-4 py-1 border-2 border-[#ff00ff] font-pixel animate-bounce">
               SYSTEM_ACTIVE
             </span>
          </div>
        </header>

        {/* Sidebar: Playlist */}
        <aside className="bg-black p-5 overflow-y-auto border-2 border-white/10 relative group">
          <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-10 pointer-events-none glitch-overlay" />
          <Playlist 
            currentTrackIndex={music.currentTrackIndex} 
            onTrackSelect={music.handleTrackSelect} 
          />
        </aside>

        {/* Main: Game Arena */}
        <main className="bg-[#050005] flex flex-col items-center justify-center relative p-8 border-2 border-white/5 overflow-hidden">
           <div className="absolute top-4 right-4 text-[8px] text-[#00ffff] font-pixel opacity-20">SIGNAL: 98%</div>
           <SnakeGame onScoreChange={setScore} />
        </main>

        {/* Sidebar: Stats Panel */}
        <aside className="bg-black p-6 border-2 border-white/10 font-pixel">
           <div className="text-[10px] uppercase text-[#ff00ff] mb-6 underline decoration-double">DATA_LOGS</div>
           
           <div className="bg-black p-5 border-4 border-[#00ffff] text-center mb-6 relative group">
              <div className="absolute inset-0 bg-[#00ffff]/5 glitch-overlay opacity-50" />
              <span className="text-[8px] text-[#00ffff] uppercase block mb-3">FRAGMENTS_COLLECTED</span>
              <span className="text-3xl font-black text-white block tabular-nums crt-text">
                {score.toString().padStart(6, '0')}
              </span>
              <span className="text-[6px] text-white/30 block mt-4 uppercase tracking-tighter">NODE_ID: AIS_17_04</span>
           </div>

           <div className="space-y-4">
              <div className="text-[8px] uppercase text-white/40 mb-3">SYSTEM_ANOMALIES</div>
              <div className="text-[#ff00ff] text-[8px] tracking-widest uppercase animate-pulse flex items-center gap-2">
                <div className="w-1 h-1 bg-[#ff00ff]" /> RHYTHM_PULSE_SYNCED
              </div>
              <div className="text-white/20 text-[6px] truncate">ERROR_0x4F: BUFFER_OVERFLOW_MITIGATED</div>
           </div>
        </aside>

        {/* Footer: Music Controls */}
        <footer className="col-span-3 bg-black border-4 border-[#ff00ff] flex items-center px-10 gap-16 relative">
          <div className="absolute inset-0 bg-white/5 pointer-events-none opacity-20 glitch-overlay" />
          <NowPlaying currentTrack={music.currentTrack} />

          <div className="flex-1 flex flex-col gap-3 font-pixel">
             <div className="flex items-center justify-between text-[8px] text-[#00ffff] mb-[-4px]">
                <span className="animate-pulse">PULSE_FREQUENCY: OPTIMAL</span>
                <span>{Math.floor(music.progress).toString().padStart(3, '0')}/100</span>
             </div>
             <div className="h-4 bg-white/5 border border-white/20 relative">
                <div 
                  className="absolute left-0 top-0 h-full bg-[#ff00ff] shadow-[0_0_15px_#ff00ff] transition-all duration-300" 
                  style={{ width: `${music.progress}%` }}
                />
                {/* Horizontal lines for meter look */}
                <div className="absolute inset-0 flex justify-evenly pointer-events-none">
                   {[...Array(10)].map((_, i) => (
                     <div key={i} className="w-[1px] h-full bg-black/40" />
                   ))}
                </div>
             </div>
          </div>

          <div className="relative group">
            <PlayerControls 
              isPlaying={music.isPlaying}
              togglePlay={music.togglePlay}
              handleNext={music.handleNext}
              handlePrev={music.handlePrev}
            />
          </div>
        </footer>

      </div>
    </div>
  );
}
