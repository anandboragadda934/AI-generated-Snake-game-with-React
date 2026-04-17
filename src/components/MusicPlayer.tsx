import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack } from 'lucide-react';
import { TRACKS } from '../constants';

// Sub-component: Playlist (for Sidebar)
export function Playlist({ currentTrackIndex, onTrackSelect }: { currentTrackIndex: number, onTrackSelect: (i: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="text-[10px] uppercase text-[#ff00ff] tracking-widest mb-4 font-pixel animate-pulse underline">AUDIO_FEED_RECOVERY</div>
      {TRACKS.map((track, i) => (
        <div 
          key={track.id}
          onClick={() => onTrackSelect(i)}
          className={`group flex items-center gap-3 p-2 cursor-pointer border-2 transition-all ${i === currentTrackIndex ? 'border-[#00ffff] bg-[#00ffff]/10' : 'border-transparent hover:border-[#ff00ff]/30'}`}
        >
          <div className="w-12 h-12 bg-black flex items-center justify-center text-[10px] font-bold text-[#ff00ff] overflow-hidden border border-white/10 group-hover:glitch-overlay">
             <img src={track.cover} alt="" className="w-full h-full object-cover grayscale brightness-50 group-hover:grayscale-0 group-hover:brightness-100" />
          </div>
          <div className="flex-1 min-w-0 font-pixel">
            <h4 className="text-[10px] text-white truncate group-hover:crt-text">{track.title}</h4>
            <p className="text-[8px] text-[#ff00ff] truncate opacity-60">FRAG: {track.artist}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// Sub-component: NowPlaying (for Footer Left)
export function NowPlaying({ currentTrack }: { currentTrack: typeof TRACKS[0] }) {
  return (
    <div className="flex items-center gap-4 w-72 group">
      <div className="w-14 h-14 bg-black border-2 border-[#ff00ff] overflow-hidden group-hover:glitch-overlay">
        <img src={currentTrack.cover} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="min-w-0 font-pixel">
        <h4 className="text-[12px] text-white truncate crt-text">{currentTrack.title}</h4>
        <p className="text-[10px] text-[#00ffff] truncate uppercase tracking-tighter">{currentTrack.artist}</p>
      </div>
    </div>
  );
}

// Sub-component: PlayerControls (for Footer Center)
export function PlayerControls({ isPlaying, togglePlay, handleNext, handlePrev }: { isPlaying: boolean, togglePlay: () => void, handleNext: () => void, handlePrev: () => void }) {
  return (
    <div className="flex items-center gap-4">
      <button onClick={handlePrev} className="p-3 border-2 border-white/20 text-white hover:border-[#00ffff] hover:text-[#00ffff] transition-colors active:translate-y-1">
        <SkipBack size={18} />
      </button>
      <button 
        onClick={togglePlay}
        className="w-16 h-16 border-4 border-[#ff00ff] bg-black flex items-center justify-center text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black transition-all active:scale-90"
      >
        {isPlaying ? <Pause size={28} /> : <Play size={28} className="translate-x-1" />}
      </button>
      <button onClick={handleNext} className="p-3 border-2 border-white/20 text-white hover:border-[#00ffff] hover:text-[#00ffff] transition-colors active:translate-y-1">
        <SkipForward size={18} />
      </button>
    </div>
  );
}

// Main component as a logic manager (not used directly in App, but can be for backward compatibility or as a hook)
export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  return {
    currentTrack,
    currentTrackIndex,
    isPlaying,
    progress,
    togglePlay: () => setIsPlaying(!isPlaying),
    handleNext: () => {
      setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
      setIsPlaying(true);
    },
    handlePrev: () => {
      setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
      setIsPlaying(true);
    },
    handleTrackSelect: (i: number) => {
      setCurrentTrackIndex(i);
      setIsPlaying(true);
    },
    audioElement: (
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => {
           setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
           setIsPlaying(true);
        }}
      />
    )
  };
}
