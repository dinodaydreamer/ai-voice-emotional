
import React, { useState } from 'react';
import { VoicePreset, Gender } from '../types';
import { User, UserRound, Sparkles, Info } from 'lucide-react';

interface VoiceCardProps {
  preset: VoicePreset;
  selected: boolean;
  onClick: () => void;
}

const VoiceCard: React.FC<VoiceCardProps> = ({ preset, selected, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const isMale = preset.gender === Gender.MALE;

  return (
    <div className="relative">
      <div 
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`px-4 py-3 rounded-xl cursor-pointer transition-all duration-300 flex items-center justify-between border ${
          selected 
            ? isMale 
              ? 'bg-blue-600/20 border-blue-500/50 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
              : 'bg-orange-600/20 border-orange-500 text-orange-100 shadow-[0_0_15px_rgba(249,115,22,0.2)]' 
            : 'glass hover:bg-white/5 border-white/5 text-white/60'
        }`}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className={`p-1.5 rounded-lg shrink-0 ${selected ? (isMale ? 'bg-blue-500' : 'bg-orange-500') : 'bg-white/5'}`}>
            {isMale ? (
              <User size={14} className={selected ? 'text-white' : 'text-white/40'} />
            ) : (
              <UserRound size={14} className={selected ? 'text-white' : 'text-white/40'} />
            )}
          </div>
          <div className="flex flex-col truncate">
            <span className="text-[11px] font-black tracking-tight uppercase truncate">{preset.name.split(' ')[0]}</span>
            <span className={`text-[8px] font-black uppercase tracking-widest ${isMale ? 'text-blue-400' : 'text-orange-400'}`}>
              {isMale ? 'NAM' : 'NỮ'}
            </span>
          </div>
        </div>
        {selected && <Sparkles size={10} className={isMale ? 'text-blue-400' : 'text-orange-400'} />}
      </div>

      {isHovered && (
        <div className="absolute bottom-full left-0 mb-3 w-64 z-[100] animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="glass p-4 rounded-2xl border-white/10 shadow-2xl relative bg-black">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${isMale ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                {isMale ? 'Nam' : 'Nữ'} Voice Profile
              </span>
            </div>
            <p className="text-xs text-white/80 leading-relaxed italic">
              {preset.description}
            </p>
            <div className="absolute -bottom-1 left-6 w-2 h-2 bg-black border-r border-b border-white/10 rotate-45"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceCard;
