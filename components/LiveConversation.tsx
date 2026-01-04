
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Mic, MicOff, Loader2, MessageSquare, Info } from 'lucide-react';
import { encode, decode, decodeAudioData } from '../utils/audioUtils';

const API_KEY = process.env.API_KEY || "";

const LiveConversation: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{role: string, text: string}[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputContextRef = useRef<AudioContext | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const micStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  const stopConversation = useCallback(async () => {
    setIsActive(false);
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
    }
    for (const source of sourcesRef.current) {
      source.stop();
    }
    sourcesRef.current.clear();
    
    const session = await sessionPromiseRef.current;
    if (session) {
      session.close();
    }
    sessionPromiseRef.current = null;
  }, []);

  const startConversation = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: API_KEY });
      
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      if (!inputContextRef.current) {
        inputContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          systemInstruction: 'Bạn là một trợ lý AI có giọng nói điện ảnh, giàu cảm xúc. Hãy trò chuyện bằng tiếng Việt một cách tự nhiên, ấm áp và chuyên nghiệp. Bạn có thể thay đổi cảm xúc linh hoạt tùy theo ngữ cảnh câu chuyện.',
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            const source = inputContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = inputContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = scriptProcessor;

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              
              sessionPromiseRef.current?.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputContextRef.current!.destination);
            setLoading(false);
            setIsActive(true);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              const ctx = audioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.inputTranscription) {
              setTranscriptions(prev => [...prev, {role: 'Bạn', text: message.serverContent!.inputTranscription!.text}]);
            }
            if (message.serverContent?.outputTranscription) {
              setTranscriptions(prev => [...prev, {role: 'AI', text: message.serverContent!.outputTranscription!.text}]);
            }

            if (message.serverContent?.interrupted) {
              for (const source of sourcesRef.current) {
                source.stop();
              }
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error('Live API Error:', e);
            stopConversation();
          },
          onclose: () => {
            setIsActive(false);
          }
        }
      });

      sessionPromiseRef.current = sessionPromise;

    } catch (error) {
      console.error(error);
      alert("Không thể khởi động Microphone. Vui lòng cấp quyền.");
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      stopConversation();
    };
  }, [stopConversation]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="glass p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
        
        <div className="text-center mb-12">
          <h2 className="text-4xl font-serif mb-4 italic">Đàm thoại trực tiếp</h2>
          <p className="text-white/50 max-w-lg mx-auto">
            Trải nghiệm khả năng phản hồi tức thì với giọng nói AI điện ảnh. 
            Gemini sẽ lắng nghe và trả lời bạn ngay lập tức với cảm xúc chân thực.
          </p>
        </div>

        <div className="flex flex-col items-center gap-8">
          <div className="relative">
            {isActive && (
              <div className="absolute inset-0 animate-ping bg-blue-500/20 rounded-full"></div>
            )}
            <button
              onClick={isActive ? stopConversation : startConversation}
              disabled={loading}
              className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl ${
                isActive 
                  ? 'bg-red-500 hover:bg-red-600 scale-110' 
                  : 'bg-gradient-to-tr from-blue-600 to-indigo-600 hover:scale-105'
              }`}
            >
              {loading ? (
                <Loader2 className="animate-spin text-white" size={48} />
              ) : isActive ? (
                <MicOff className="text-white" size={48} />
              ) : (
                <Mic className="text-white" size={48} />
              )}
            </button>
          </div>

          <div className="text-sm font-medium tracking-widest text-white/40 uppercase">
            {isActive ? 'ĐANG LẮNG NGHE...' : 'NHẤN ĐỂ BẮT ĐẦU TRÒ CHUYỆN'}
          </div>

          <div className="w-full bg-black/40 rounded-2xl p-6 h-[300px] overflow-y-auto border border-white/5 space-y-4">
            {transcriptions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-white/20 gap-3">
                <MessageSquare size={32} />
                <p>Cuộc hội thoại sẽ xuất hiện tại đây...</p>
              </div>
            ) : (
              transcriptions.map((t, i) => (
                <div key={i} className={`flex flex-col ${t.role === 'Bạn' ? 'items-end' : 'items-start'}`}>
                   <span className="text-[10px] text-white/30 uppercase mb-1">{t.role}</span>
                   <div className={`p-3 rounded-2xl text-sm max-w-[80%] ${t.role === 'Bạn' ? 'bg-blue-600/20 text-blue-100 rounded-tr-none' : 'bg-white/5 text-white/80 rounded-tl-none'}`}>
                     {t.text}
                   </div>
                </div>
              ))
            )}
          </div>

          <div className="flex items-start gap-3 p-4 bg-yellow-500/5 border border-yellow-500/10 rounded-xl text-yellow-200/60 text-xs">
            <Info size={16} className="mt-0.5 shrink-0" />
            <p>
              Chế độ trực tiếp sử dụng Gemini 2.5 Flash Native Audio. Đảm bảo bạn đang ở môi trường yên tĩnh để có chất lượng nhận diện giọng nói tốt nhất.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveConversation;
