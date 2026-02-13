
import React, { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import { Message } from '../types';
import { Send, Image as ImageIcon, X, Loader2, Bot, User, Volume2, StopCircle, Lock, GraduationCap, Maximize2, ZoomIn } from 'lucide-react';
import { createChatSession, sendMessageToGemini, textToSpeech } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { Chat as ChatSession } from "@google/genai";
import UpgradeModal from '../components/UpgradeModal';
import MathText from '../components/MathText';

// Audio helpers
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

interface ChatProps {
    startingTopic?: string | null;
    onTopicStarted?: () => void;
}

const Chat: React.FC<ChatProps> = ({ startingTopic, onTopicStarted }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Merhaba! Ben LGS Koçun. Takıldığın bir soru mu var? Fotoğrafını çekebilir veya buraya yazabilirsin. Birlikte çözelim! ✨',
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [inspectedImage, setInspectedImage] = useState<string | null>(null);
  
  // Usage State
  const remainingChats = usageService.getRemaining('chat');
  
  // Audio State
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Synchronous Lazy Initialization for Chat Session
  const chatSessionRef = useRef<ChatSession | null>(null);
  if (!chatSessionRef.current) {
      chatSessionRef.current = createChatSession();
  }

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      stopAudio();
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
      if (startingTopic && chatSessionRef.current && !isLoading) {
          const startLesson = async () => {
              if (onTopicStarted) onTopicStarted();
              
              const lessonPrompt = `Bana "${startingTopic}" konusunu özel ders tadında anlat. 
              KURALLAR:
              1. Konuyu hiç bilmiyormuşum gibi temelden al.
              2. Samimi, teşvik edici bir öğretmen tonu kullan.
              3. Akılda kalıcı kodlamalar veya gerçek hayat örnekleri ver.
              4. Çok uzun paragraflar yazma, adım adım gidelim.
              5. Anlatımın sonunda "Şimdi seni denemek için basit bir soru sorayım mı?" diye sor.`;

              const userMsg: Message = {
                  id: Date.now().toString(),
                  role: 'user',
                  text: `"${startingTopic}" konusunu çalışmak istiyorum. Bana anlatır mısın?`,
                  timestamp: Date.now()
              };
              
              setMessages(prev => {
                  if (prev[prev.length - 1]?.text === userMsg.text) return prev;
                  return [...prev, userMsg];
              });
              
              setIsLoading(true);

              try {
                  const responseText = await sendMessageToGemini(chatSessionRef.current!, lessonPrompt);
                  if (isMounted.current) {
                      const botMsg: Message = {
                          id: (Date.now() + 1).toString(),
                          role: 'model',
                          text: responseText,
                          timestamp: Date.now()
                      };
                      setMessages(prev => [...prev, botMsg]);
                  }
              } catch (e) {
                  console.error("Lesson start failed", e);
                  if (isMounted.current) {
                      const errorMsg: Message = {
                          id: (Date.now() + 1).toString(),
                          role: 'model',
                          text: "Ders anlatımını başlatırken bir sorun oluştu. Lütfen tekrar dene.",
                          isError: true,
                          timestamp: Date.now()
                      };
                      setMessages(prev => [...prev, errorMsg]);
                  }
              } finally {
                  if (isMounted.current) setIsLoading(false);
              }
          };
          startLesson();
      }
  }, [startingTopic]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isMounted.current) {
            setSelectedImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {}
      audioSourceRef.current = null;
    }
    if (isMounted.current) {
        setPlayingMessageId(null);
    }
  };

  const playAudio = async (text: string, messageId: string) => {
    if (playingMessageId === messageId) {
      stopAudio();
      return;
    }
    stopAudio();
    if (isMounted.current) setIsAudioLoading(true);
    if (isMounted.current) setPlayingMessageId(messageId);
    try {
      const base64Audio = await textToSpeech(text);
      if (!isMounted.current) return;
      if (!base64Audio) throw new Error("No audio data returned");
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioContextRef.current = new AudioContextClass();
      } 
      if (audioContextRef.current.state === 'suspended') {
        try { await audioContextRef.current.resume(); } catch (e) { return; }
      }
      if (!isMounted.current) return;
      const audioBytes = decodeBase64(base64Audio);
      const audioCtx = audioContextRef.current;
      const dataInt16 = new Int16Array(audioBytes.buffer);
      const frameCount = dataInt16.length; 
      const audioBuffer = audioCtx.createBuffer(1, frameCount, 24000); 
      const channelData = audioBuffer.getChannelData(0);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i] / 32768.0;
      }
      const source = audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioCtx.destination);
      source.onended = () => {
        if (isMounted.current) setPlayingMessageId(null);
        audioSourceRef.current = null;
      };
      audioSourceRef.current = source;
      source.start(0);
    } catch (error) {
      console.error("Playback failed", error);
      if (isMounted.current) setPlayingMessageId(null);
    } finally {
      if (isMounted.current) setIsAudioLoading(false);
    }
  };

  const handleSend = async () => {
    if ((!inputText.trim() && !selectedImage) || isLoading || !chatSessionRef.current) return;
    if (!usageService.checkLimit('chat')) {
        setShowUpgradeModal(true);
        return;
    }
    stopAudio();
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      image: selectedImage || undefined,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    const imageToSend = selectedImage ? selectedImage.split(',')[1] : undefined;
    const mimeType = selectedImage ? selectedImage.split(';')[0].split(':')[1] : undefined;
    setSelectedImage(null);
    setIsLoading(true);
    usageService.incrementUsage('chat');
    try {
      const responseText = await sendMessageToGemini(
        chatSessionRef.current!,
        userMessage.text,
        imageToSend,
        mimeType
      );
      if (isMounted.current) {
          const botMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: responseText,
            timestamp: Date.now()
          };
          setMessages(prev => [...prev, botMessage]);
      }
    } catch (error) {
      if (isMounted.current) {
          const errorMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: 'Üzgünüm, bağlantı koptu veya bir hata oluştu. Lütfen tekrar dene.',
            isError: true,
            timestamp: Date.now()
          };
          setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      if (isMounted.current) setIsLoading(false);
    }
  };

  return (
    <Layout title="SORU ÇÖZ" subtitle="Yapay Zeka Asistanı" noScroll>
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        featureName="Yapay Zeka ile Soru Çözme" 
      />

      {/* IMAGE INSPECTION LIGHTBOX */}
      {inspectedImage && (
          <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-200">
              <button 
                onClick={() => setInspectedImage(null)}
                className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white z-[110] transition-colors"
              >
                  <X size={24} />
              </button>
              <div className="w-full h-full flex items-center justify-center p-4">
                  <img 
                    src={inspectedImage} 
                    alt="Inspect" 
                    className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300"
                  />
              </div>
              <div className="absolute bottom-10 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 text-white/70 text-xs font-medium">
                  Kapatmak için butona bas veya dışarı dokun
              </div>
          </div>
      )}
      
      <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 relative transition-colors duration-300">
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex max-w-[90%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                  msg.role === 'user' ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300' : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-blue-500'
                }`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={18} />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`p-4 rounded-2xl relative shadow-sm text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-none font-sans'
                  } ${msg.isError ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 border-red-100 dark:border-red-900' : ''}`}
                >
                  {msg.image && (
                    <div className="relative group cursor-pointer" onClick={() => setInspectedImage(msg.image!)}>
                      <img 
                        src={msg.image} 
                        alt="User uploaded" 
                        className="w-full max-w-[240px] rounded-lg mb-2 border border-slate-200 dark:border-slate-700 transition-all group-hover:brightness-90" 
                      />
                      <div className="absolute top-2 right-2 p-1.5 bg-black/40 backdrop-blur-sm rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn size={14} />
                      </div>
                    </div>
                  )}
                  <div className="whitespace-pre-wrap math-text">
                      <MathText text={msg.text} />
                  </div>
                  
                  {/* Audio Player */}
                  {msg.role === 'model' && !msg.isError && (
                    <button 
                      onClick={() => playAudio(msg.text, msg.id)}
                      disabled={isAudioLoading && playingMessageId !== msg.id}
                      className={`mt-2 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                         playingMessageId === msg.id 
                           ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300' 
                           : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                      }`}
                    >
                       {playingMessageId === msg.id ? (
                         isAudioLoading ? <Loader2 size={12} className="animate-spin" /> : <StopCircle size={14} />
                       ) : (
                         <Volume2 size={14} />
                       )}
                       <span>{playingMessageId === msg.id ? (isAudioLoading ? 'Yükleniyor...' : 'Dinle') : 'Seslendir'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
               <div className="flex items-end gap-2">
                 <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-blue-500 flex items-center justify-center shrink-0 shadow-sm">
                    <GraduationCap size={18} />
                 </div>
                 <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                 </div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className="shrink-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-3 z-10 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] pb-safe transition-colors">
          
          {remainingChats < 999 && (
              <div className="text-center mb-2">
                  <button 
                    onClick={() => setShowUpgradeModal(true)}
                    className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 transition-colors text-slate-500 dark:text-slate-400 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700"
                  >
                      Kalan Hakkın: {remainingChats} (Yükselt)
                  </button>
              </div>
          )}

          {selectedImage && (
            <div className="mx-2 mb-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 p-2 rounded-lg flex items-center gap-2 shadow-sm">
              <span className="text-xs font-bold">Görsel Eklendi</span>
              <button onClick={() => setSelectedImage(null)} className="text-slate-400 hover:text-red-500">
                <X size={14} />
              </button>
            </div>
          )}
          
          <div className="flex items-end gap-2 max-w-lg mx-auto">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-3 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-slate-700 transition-all shrink-0"
              disabled={isLoading}
            >
              <ImageIcon size={20} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              className="hidden"
            />
            
            <div className="flex-1 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center px-4 py-2 border border-slate-200 dark:border-slate-700 focus-within:border-blue-400 dark:focus-within:border-blue-500 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all">
              <textarea
                autoFocus
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={remainingChats > 0 ? "Buraya yaz..." : "Hakkın doldu (Yükselt)"}
                className="w-full bg-transparent border-none focus:ring-0 resize-none text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 max-h-24 py-1"
                rows={1}
                disabled={remainingChats === 0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
            </div>

            <button
              onClick={handleSend}
              disabled={(!inputText.trim() && !selectedImage) || isLoading || remainingChats === 0}
              className={`p-3 rounded-full shrink-0 transition-all duration-300 shadow-sm ${
                (!inputText.trim() && !selectedImage) || isLoading || remainingChats === 0
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600'
                  : 'bg-indigo-600 text-white hover:scale-105 active:scale-95'
              }`}
            >
              {remainingChats === 0 ? <Lock size={20} /> : <Send size={20} />}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Chat;
