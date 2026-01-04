
import React, { useState, useEffect } from 'react';
import { Waves, Layers, MessageSquareText, Key, ShieldAlert, ShieldCheck } from 'lucide-react';
import TTSCreator from './components/TTSCreator';

type Tab = 'single' | 'dialogue';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('single');
  const [apiKey, setApiKey] = useState<string>(localStorage.getItem('gemini_api_key') || '');

  useEffect(() => {
    localStorage.setItem('gemini_api_key', apiKey);
  }, [apiKey]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/5 px-8 py-4">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 group cursor-pointer shrink-0">
            <div className="bg-orange-500 p-2.5 rounded-[15px] group-hover:rotate-[30deg] transition-all duration-500 shadow-xl shadow-orange-500/20">
              <Waves className="text-black" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-white uppercase">
                AI VOICE <span className="text-orange-500">EMOTIONAL</span>
              </h1>
              <p className="text-[9px] uppercase tracking-[0.4em] text-white/30 font-bold">Creator Engine v3.0</p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-1 justify-center max-w-2xl">
            <div className={`flex items-center gap-3 bg-black/40 border rounded-[20px] px-4 py-2 w-full transition-all ${apiKey ? 'border-green-500/30' : 'border-orange-500/30'}`}>
              {apiKey ? <ShieldCheck size={18} className="text-green-500" /> : <Key size={18} className="text-orange-500" />}
              <input 
                type="password"
                placeholder="Nhập Gemini API Key để kích hoạt..."
                className="bg-transparent border-none focus:ring-0 text-sm w-full text-white placeholder:text-white/10"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              {!apiKey && <span className="text-[9px] font-black text-orange-500 animate-pulse whitespace-nowrap">BẮT BUỘC</span>}
            </div>

            <nav className="flex items-center gap-1 bg-white/5 p-1 rounded-[20px] border border-white/5 shrink-0">
              <button 
                onClick={() => setActiveTab('single')}
                className={`flex items-center gap-2 px-6 py-2 rounded-[16px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'single' ? 'bg-orange-500 text-black' : 'text-white/40 hover:text-white/70'}`}
              >
                <Layers size={14} />
                Đơn lẻ
              </button>
              <button 
                onClick={() => setActiveTab('dialogue')}
                className={`flex items-center gap-2 px-6 py-2 rounded-[16px] text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'dialogue' ? 'bg-orange-500 text-black' : 'text-white/40 hover:text-white/70'}`}
              >
                <MessageSquareText size={14} />
                Hội thoại
              </button>
            </nav>
          </div>

          <div className="hidden lg:flex flex-col items-end shrink-0">
            <span className="text-[10px] text-white/20 uppercase font-bold tracking-widest">Auth Status</span>
            <div className="flex items-center gap-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${apiKey ? 'bg-green-500' : 'bg-red-500 animate-pulse'}`}></div>
              <span className={`text-[10px] font-black uppercase ${apiKey ? 'text-green-500' : 'text-red-500'}`}>
                {apiKey ? 'API KEY READY' : 'NO API KEY'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-orange-600/5 rounded-full blur-[150px] -z-10"></div>
        <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] bg-orange-500/5 rounded-full blur-[100px] -z-10"></div>
        <TTSCreator mode={activeTab} apiKey={apiKey} />
      </main>

      {/* Footer */}
      <footer className="py-8 px-8 border-t border-white/5 bg-black">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-white/20 text-[10px] font-bold uppercase tracking-widest">
            &copy; 2025 AI Voice Emotional Creator • Powered by Gemini Flash
          </p>
          <div className="flex gap-4 items-center">
             <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
                <ShieldAlert size={12} className="text-orange-500" />
                <span className="text-[9px] text-white/40 font-bold uppercase tracking-tighter italic">Dữ liệu được bảo mật bởi người dùng</span>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
