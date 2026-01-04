
import React, { useState, useRef, useMemo } from 'react';
import { VOICE_PRESETS, EMOTIONS, CONTENT_TYPES, ACCENTS } from '../constants';
import { VoicePreset, Emotion, DialogueTurn, Speaker, ContentType, Accent, Gender } from '../types';
import VoiceCard from './VoiceCard';
import { generateTTS, generateMultiSpeakerTTS } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audioUtils';
import { Loader2, Plus, Trash2, Settings2, Hash, MapPin, AudioWaveform, Sparkles, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface TTSCreatorProps {
  mode: 'single' | 'dialogue';
  apiKey: string;
}

const TTSCreator: React.FC<TTSCreatorProps> = ({ mode, apiKey }) => {
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const [contentType, setContentType] = useState<ContentType>(ContentType.STORY);
  const [selectedAccent, setSelectedAccent] = useState<Accent>(Accent.NORTH);
  const [genderFilter, setGenderFilter] = useState<'all' | Gender>('all');
  const [useSeed, setUseSeed] = useState(false);
  const [seedValue, setSeedValue] = useState<number>(Math.floor(Math.random() * 1000000));

  const [singleText, setSingleText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<VoicePreset>(VOICE_PRESETS[0]);
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion>(Emotion.NEUTRAL);

  const [speakers, setSpeakers] = useState<Speaker[]>([
    { id: 's1', name: 'Nhân vật 1', voicePreset: { ...VOICE_PRESETS.find(v => v.id === 'algenib')!, accent: Accent.NORTH } },
    { id: 's2', name: 'Nhân vật 2', voicePreset: { ...VOICE_PRESETS.find(v => v.id === 'achernar')!, accent: Accent.SOUTH } }
  ]);
  const [turns, setTurns] = useState<DialogueTurn[]>([
    { speakerId: 's1', text: '', emotion: Emotion.NEUTRAL }
  ]);

  const audioRef = useRef<HTMLAudioElement>(null);

  const filteredVoices = useMemo(() => {
    if (genderFilter === 'all') return VOICE_PRESETS;
    return VOICE_PRESETS.filter(v => v.gender === genderFilter);
  }, [genderFilter]);

  const validate = () => {
    if (!apiKey) {
      alert("Vui lòng nhập API Key trên thanh menu để sử dụng!");
      return false;
    }
    return true;
  };

  const handleGenerateSingle = async () => {
    if (!validate()) return;
    if (!singleText.trim()) return;
    setLoading(true);
    try {
      const audioData = await generateTTS(
        singleText, 
        selectedVoice.voiceName, 
        selectedAccent, 
        selectedEmotion,
        contentType,
        apiKey,
        useSeed ? seedValue : undefined
      );
      if (audioData) processAndPlayAudio(audioData);
    } catch (error) {
      console.error(error);
      alert("Lỗi: Kiểm tra lại API Key hoặc nội dung văn bản.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateDialogue = async () => {
    if (!validate()) return;
    if (turns.some(t => !t.text.trim())) return;
    setLoading(true);
    try {
      const audioData = await generateMultiSpeakerTTS(
        turns, 
        speakers, 
        contentType,
        apiKey,
        useSeed ? seedValue : undefined
      );
      if (audioData) processAndPlayAudio(audioData);
    } catch (error) {
      console.error(error);
      alert("Lỗi engine hội thoại. Hãy đảm bảo API Key hợp lệ.");
    } finally {
      setLoading(false);
    }
  };

  const processAndPlayAudio = async (base64Data: string) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const buffer = await decodeAudioData(decode(base64Data), audioContext, 24000, 1);
    const wavBuffer = await audioContextToWav(buffer);
    const blob = new Blob([wavBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    setAudioUrl(url);
    setTimeout(() => audioRef.current?.play(), 100);
  };

  const audioContextToWav = async (buffer: AudioBuffer) => {
    let length = buffer.length * 2;
    let view = new DataView(new ArrayBuffer(44 + length));
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i));
    };
    writeString(0, 'RIFF'); view.setUint32(4, 36 + length, true); writeString(8, 'WAVE'); writeString(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, 24000, true);
    view.setUint32(28, 24000 * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); writeString(36, 'data');
    view.setUint32(40, length, true);
    let offset = 44;
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, channel[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return view.buffer;
  };

  const addTurn = () => {
    const lastTurn = turns[turns.length - 1];
    const nextSpeakerId = lastTurn?.speakerId === 's1' ? 's2' : 's1';
    setTurns([...turns, { speakerId: nextSpeakerId, text: '', emotion: Emotion.NEUTRAL }]);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Controls */}
        <div className="w-full lg:w-[320px] shrink-0 space-y-6">
          <div className="glass p-6 rounded-3xl border-white/5 space-y-6">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-orange-500 flex items-center gap-2">
              <Settings2 size={16} />
              Thiết lập dự án
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-white/40 uppercase mb-3 tracking-widest">Loại nội dung</label>
                <select 
                  className="w-full bg-black border border-white/10 rounded-2xl p-3 text-sm focus:border-orange-500 outline-none transition-all cursor-pointer"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ContentType)}
                >
                  {CONTENT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>

              {mode === 'single' && (
                <div>
                  <label className="block text-[10px] font-black text-white/40 uppercase mb-3 tracking-widest flex items-center gap-1">
                    <MapPin size={10} /> Vùng miền mặc định
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {ACCENTS.map(accent => (
                      <button
                        key={accent}
                        onClick={() => setSelectedAccent(accent)}
                        className={`text-[11px] py-2.5 px-4 rounded-xl border text-left transition-all ${
                          selectedAccent === accent 
                            ? 'border-orange-500 bg-orange-500 text-black font-bold' 
                            : 'border-white/5 bg-white/5 text-white/40 hover:border-white/20'
                        }`}
                      >
                        {accent}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest">Cố định giọng (Seed)</label>
                  <button 
                    onClick={() => setUseSeed(!useSeed)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${useSeed ? 'bg-orange-500' : 'bg-white/10'}`}
                  >
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${useSeed ? 'translate-x-5' : 'translate-x-1'}`} />
                  </button>
                </div>
                {useSeed && (
                  <div className="flex items-center gap-2 bg-black border border-white/10 rounded-xl px-3 py-2 animate-in slide-in-from-top-1">
                    <Hash size={14} className="text-orange-500" />
                    <input 
                      type="number" 
                      className="bg-transparent border-none focus:ring-0 text-sm w-full text-white"
                      placeholder="Nhập mã seed..."
                      value={seedValue}
                      onChange={(e) => setSeedValue(parseInt(e.target.value) || 0)}
                    />
                  </div>
                )}
              </div>

              {!apiKey && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex flex-col items-center gap-2 text-center animate-pulse">
                   <ShieldAlert size={20} className="text-red-500" />
                   <p className="text-[10px] text-red-200 font-black uppercase leading-tight">Yêu cầu API Key để kích hoạt engine</p>
                </div>
              )}
            </div>
          </div>

          <button 
            disabled={loading || !apiKey}
            onClick={mode === 'single' ? handleGenerateSingle : handleGenerateDialogue}
            className={`w-full py-5 text-black font-black uppercase tracking-tighter text-xl rounded-[24px] flex items-center justify-center gap-3 transition-all active:scale-95 glow-orange ${loading || !apiKey ? 'bg-zinc-700 opacity-50 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-400'}`}
          >
            {loading ? <Loader2 className="animate-spin" /> : <AudioWaveform size={24} />}
            TẠO GIỌNG ĐỌC
          </button>

          {audioUrl && (
            <div className="glass p-3 rounded-2xl border-orange-500/20 animate-in zoom-in-95">
               <audio ref={audioRef} src={audioUrl} controls className="w-full h-10 invert brightness-200" />
            </div>
          )}
        </div>

        {/* Editor Area */}
        <div className="flex-1 space-y-8">
          {mode === 'single' ? (
            <div className="space-y-8 animate-in slide-in-from-right-4">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                     <Sparkles size={16} className="text-orange-500" />
                     <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white/80">Thư viện giọng đọc đa cảm xúc</h3>
                  </div>
                  <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/5">
                    {['all', Gender.MALE, Gender.FEMALE].map((g) => (
                      <button 
                        key={g}
                        onClick={() => setGenderFilter(g as any)}
                        className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                          genderFilter === g ? 'bg-white/10 text-white' : 'text-white/20 hover:text-white/40'
                        }`}
                      >
                        {g === 'all' ? 'Tất cả' : g === Gender.MALE ? 'NAM' : 'NỮ'}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3">
                  {filteredVoices.map(p => (
                    <VoiceCard key={p.id} preset={p} selected={selectedVoice.id === p.id} onClick={() => setSelectedVoice(p)} />
                  ))}
                </div>
              </div>

              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-600 to-orange-400 rounded-[48px] opacity-10 group-hover:opacity-40 transition duration-500 blur-md"></div>
                <div className="relative glass p-10 rounded-[48px] min-h-[480px] flex flex-col border-2 border-orange-500/10 focus-within:border-orange-500/40 transition-all shadow-2xl bg-black/40">
                  <textarea
                    placeholder="Nhập kịch bản điện ảnh của bạn..."
                    className="w-full flex-1 bg-transparent border-none focus:ring-0 text-3xl font-serif-vn italic resize-none leading-relaxed placeholder:text-white/5 text-orange-50"
                    value={singleText}
                    onChange={(e) => setSingleText(e.target.value)}
                  />
                  
                  {/* Emotional Selector Pills - As per provided image */}
                  <div className="pt-8 border-t border-white/5 mt-6">
                    <label className="block text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Lựa chọn biểu cảm giọng nói</label>
                    <div className="flex flex-wrap gap-2 pb-4">
                      {EMOTIONS.map(e => (
                        <button
                          key={e}
                          onClick={() => setSelectedEmotion(e)}
                          className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all duration-300 flex items-center gap-2 ${
                            selectedEmotion === e 
                              ? 'bg-orange-500 text-black border-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.4)]' 
                              : 'text-white/40 border-white/10 hover:border-white/30 hover:text-white/60 bg-white/5'
                          }`}
                        >
                          {selectedEmotion === e && <CheckCircle2 size={12} />}
                          {e}
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-end pt-4">
                      <span className="text-orange-500 text-sm font-black tracking-widest uppercase opacity-50">{singleText.length} kí tự</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-h-[850px] overflow-y-auto pr-4 pb-10 animate-in slide-in-from-right-4">
               {/* Dialogue Configuration */}
               <div className="glass p-8 rounded-[32px] border-white/5 mb-6">
                  <div className="flex items-center justify-between mb-8">
                    <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em]">Phân vai nhân vật điện ảnh</h4>
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-green-500"></div>
                       <span className="text-[9px] text-white/50 uppercase font-black tracking-widest italic">Engine v3.0 Active</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {speakers.map((s, idx) => {
                      const isNV1 = idx === 0;
                      return (
                        <div key={s.id} className={`p-6 bg-white/5 rounded-[32px] border-2 transition-all ${isNV1 ? 'border-orange-500/20 shadow-[0_0_20px_rgba(249,115,22,0.05)] hover:border-orange-500/60' : 'border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.05)] hover:border-blue-500/60'}`}>
                          <div className="flex items-center gap-4 mb-6">
                            <div className={`w-14 h-14 rounded-[20px] flex items-center justify-center font-black text-3xl shadow-2xl ${isNV1 ? 'bg-orange-500 text-black shadow-orange-500/30' : 'bg-blue-500 text-white shadow-blue-500/30'}`}>
                              {idx + 1}
                            </div>
                            <div className="flex-1">
                              <input 
                                type="text"
                                className={`bg-transparent border-none focus:ring-0 text-lg font-black w-full uppercase tracking-widest font-serif-vn p-0 ${isNV1 ? 'text-orange-500' : 'text-blue-500'}`}
                                value={s.name}
                                onChange={(e) => {
                                  const newSpeakers = [...speakers];
                                  newSpeakers[idx].name = e.target.value;
                                  setSpeakers(newSpeakers);
                                }}
                              />
                              <div className="text-[9px] font-black uppercase tracking-[0.2em] mt-1 text-white/20">Actor Profile</div>
                            </div>
                          </div>
                          
                          <div className="space-y-5">
                            <div>
                              <span className="text-[10px] text-white/30 font-black uppercase tracking-widest px-1 block mb-3">Vùng miền chuyên biệt</span>
                              <div className="flex gap-2">
                                {ACCENTS.map(accent => (
                                  <button
                                    key={accent}
                                    onClick={() => {
                                       const newSpeakers = [...speakers];
                                       newSpeakers[idx].voicePreset.accent = accent;
                                       setSpeakers(newSpeakers);
                                    }}
                                    className={`flex-1 text-[10px] py-2 rounded-xl border text-center transition-all font-black uppercase tracking-tighter ${
                                      s.voicePreset.accent === accent 
                                        ? isNV1 ? 'border-orange-500 bg-orange-500 text-black' : 'border-blue-500 bg-blue-500 text-white'
                                        : 'border-white/5 bg-white/5 text-white/20 hover:text-white/40'
                                    }`}
                                  >
                                    {accent.replace('Miền ', '')}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] text-white/30 font-black uppercase tracking-widest px-1 block mb-3">Engine giọng đọc</span>
                              <select 
                                className={`w-full bg-black border rounded-2xl p-4 text-xs font-bold outline-none cursor-pointer transition-all ${isNV1 ? 'border-orange-500/20 text-orange-400 focus:border-orange-500' : 'border-blue-500/20 text-blue-400 focus:border-blue-500'}`}
                                value={s.voicePreset.id}
                                onChange={(e) => {
                                  const preset = VOICE_PRESETS.find(p => p.id === e.target.value);
                                  if (preset) {
                                    const newSpeakers = [...speakers];
                                    const currentAccent = newSpeakers[idx].voicePreset.accent;
                                    newSpeakers[idx].voicePreset = { ...preset, accent: currentAccent };
                                    setSpeakers(newSpeakers);
                                  }
                                }}
                              >
                                <optgroup label="GIỌNG NAM" className="bg-zinc-900 text-blue-400">
                                  {VOICE_PRESETS.filter(p => p.gender === Gender.MALE).map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                  ))}
                                </optgroup>
                                <optgroup label="GIỌNG NỮ" className="bg-zinc-900 text-orange-400">
                                  {VOICE_PRESETS.filter(p => p.gender === Gender.FEMALE).map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                  ))}
                                </optgroup>
                              </select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
               </div>

              {turns.map((turn, index) => {
                const speakerIndex = speakers.findIndex(s => s.id === turn.speakerId);
                const speaker = speakers[speakerIndex];
                const isNV1 = speakerIndex === 0;
                
                return (
                  <div key={index} className="flex gap-6 group animate-in slide-in-from-bottom-4" style={{animationDelay: `${index * 100}ms`}}>
                    <div className="flex flex-col items-center pt-2">
                       <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center border-2 transition-all duration-500 shadow-xl ${isNV1 ? 'border-orange-500 bg-orange-500/10 text-orange-500' : 'border-blue-500 bg-blue-500/10 text-blue-500'}`}>
                         <span className="text-3xl font-black italic">{speakerIndex + 1}</span>
                       </div>
                       {index !== turns.length - 1 && <div className="w-px flex-1 bg-white/5 my-4"></div>}
                    </div>
                    <div className="flex-1 relative">
                      <div className={`absolute -inset-0.5 rounded-[40px] opacity-0 group-hover:opacity-100 transition duration-500 blur-sm ${isNV1 ? 'bg-orange-500/20' : 'bg-blue-500/20'}`}></div>
                      <div className={`relative glass p-8 rounded-[40px] border-2 transition-all shadow-2xl bg-black/40 ${isNV1 ? 'border-orange-500/10 group-hover:border-orange-500/40' : 'border-blue-500/10 group-hover:border-blue-500/40'}`}>
                        <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
                          <div className="flex items-center gap-3">
                            <select 
                              className={`bg-transparent border-none text-[12px] font-black uppercase tracking-[0.2em] focus:ring-0 cursor-pointer p-0 ${isNV1 ? 'text-orange-500' : 'text-blue-500'}`}
                              value={turn.speakerId}
                              onChange={(e) => {
                                const newTurns = [...turns];
                                newTurns[index].speakerId = e.target.value;
                                setTurns(newTurns);
                              }}
                            >
                              {speakers.map((s, i) => <option key={s.id} value={s.id} className="bg-black">Vai {i + 1}: {s.name}</option>)}
                            </select>
                            <span className={`text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-lg bg-white/5 text-white/30`}>
                              {speaker?.voicePreset.gender === Gender.MALE ? 'NAM' : 'NỮ'} • {speaker?.voicePreset.accent}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <select 
                              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[10px] text-white/60 font-black uppercase tracking-widest outline-none cursor-pointer hover:bg-white/10"
                              value={turn.emotion}
                              onChange={(e) => {
                                const newTurns = [...turns];
                                newTurns[index].emotion = e.target.value as Emotion;
                                setTurns(newTurns);
                              }}
                            >
                              {EMOTIONS.map(e => <option key={e} value={e} className="bg-black">{e}</option>)}
                            </select>
                            <button 
                              onClick={() => index > 0 && setTurns(turns.filter((_, i) => i !== index))}
                              className="text-white/10 hover:text-red-500 transition-all p-2 rounded-lg hover:bg-red-500/10"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                        <textarea 
                          className={`w-full bg-transparent border-none focus:ring-0 text-xl p-0 resize-none h-24 font-serif-vn italic leading-relaxed placeholder:text-white/5 ${isNV1 ? 'text-orange-50' : 'text-blue-50'}`}
                          placeholder="Nhập kịch bản thoại..."
                          value={turn.text}
                          onChange={(e) => {
                            const newTurns = [...turns];
                            newTurns[index].text = e.target.value;
                            setTurns(newTurns);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
              
              <button 
                onClick={addTurn}
                className="w-full py-12 border-2 border-dashed border-white/5 hover:border-orange-500/30 rounded-[40px] flex flex-col items-center justify-center gap-4 text-white/10 hover:text-orange-500 transition-all group bg-white/[0.01] hover:bg-orange-500/[0.03]"
              >
                <div className="w-12 h-12 rounded-full border-2 border-current flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Plus size={24} className="group-hover:rotate-90 transition-transform duration-500" />
                </div>
                <span className="text-xs font-black uppercase tracking-[0.5em]">Thêm thoại kịch bản</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TTSCreator;
