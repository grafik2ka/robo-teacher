
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Layout from '../components/Layout';
import RobotFace from '../components/RobotFace';
import { GoogleGenAI, LiveServerMessage, Modality, Blob, FunctionDeclaration, Type } from "@google/genai";
import { Mic, MicOff, Power, Play, BookOpen, X, ChevronRight, GraduationCap, ArrowLeft, List, Search, Layers, Zap, Atom, Palette, Binary, Music, Microscope, Sigma, Cpu, Globe, Sparkles, Compass, Rocket, Library, Clock, AlertTriangle, Crown, Monitor, Eraser, PenTool, Flame } from 'lucide-react';
import { authService } from '../services/authService';
import { usageService } from '../services/usageService';
import { Subject } from '../types';
import UpgradeModal from '../components/UpgradeModal';
import MathText from '../components/MathText';

// ... (Existing CURRICULUM and TOOL DEFINITION constants remain unchanged)
// --- COMPREHENSIVE CURRICULUM ---
const FULL_CURRICULUM: Record<string, Record<string, string[]>> = {
    '5': {
        [Subject.MATH]: ['Doğal Sayılar', 'Kesirler', 'Ondalık Gösterim', 'Yüzdeler', 'Temel Geometrik Kavramlar', 'Veri Toplama'],
        [Subject.SCIENCE]: ['Güneş, Dünya ve Ay', 'Canlılar Dünyası', 'Kuvvetin Ölçülmesi', 'Madde ve Değişim', 'Işığın Yayılması', 'İnsan ve Çevre'],
        [Subject.TURKISH]: ['Sözcükte Anlam', 'Cümlede Anlam', 'Paragraf', 'Kök ve Ekler', 'Ses Bilgisi', 'Yazım Kuralları']
    },
    '6': {
        [Subject.MATH]: ['Çarpanlar ve Katlar', 'Kümeler', 'Tam Sayılar', 'Kesirlerle İşlemler', 'Ondalık Gösterim', 'Oran', 'Cebirsel İfadeler'],
        [Subject.SCIENCE]: ['Güneş Sistemi ve Tutulmalar', 'Vücudumuzdaki Sistemler', 'Kuvvet ve Hareket', 'Madde ve Isı', 'Ses ve Özellikleri'],
        [Subject.TURKISH]: ['Sözcükte Anlam', 'Cümlede Anlam', 'Paragraf', 'Tamlamalar', 'Zamirler', 'Edat ve Bağlaç']
    },
    '7': {
        [Subject.MATH]: ['Tam Sayılarla İşlemler', 'Rasyonel Sayılar', 'Cebirsel İfadeler', 'Eşitlik ve Denklem', 'Oran ve Orantı', 'Yüzdeler', 'Doğrular ve Açılar'],
        [Subject.SCIENCE]: ['Hücre ve Bölünmeler', 'Kuvvet ve Enerji', 'Saf Madde ve Karışımlar', 'Işığın Madde ile Etkileşimi', 'Aynalar'],
        [Subject.TURKISH]: ['Fiiller', 'Zarflar', 'Anlatım Bozuklukları', 'Paragrafın Yapısı', 'Yazım Kuralları']
    },
    '8': {
        [Subject.MATH]: ["Çarpanlar ve Katlar", "Üslü İfadeler", "Kareköklü İfadeler", "Veri Analizi", "Olasılık", "Cebirsel İfadeler", "Denklemler", "Eşitsizlikler"],
        [Subject.SCIENCE]: ["Mevsimler ve İklim", "DNA ve Genetik Kod", "Basınç", "Madde ve Endüstri", "Basit Makineler", "Enerji Dönüşümleri"],
        [Subject.TURKISH]: ["Fiilimsiler", "Cümlenin Ögeleri", "Sözcükte Anlam", "Paragraf Taktikleri", "Yazım Kuralları", "Sözel Mantık"],
        [Subject.HISTORY]: ["Bir Kahraman Doğuyor", "Milli Uyanış", "Ya İstiklal Ya Ölüm", "Atatürkçülük"],
        [Subject.ENGLISH]: ["Friendship", "Teen Life", "In The Kitchen", "On The Phone", "The Internet"],
        [Subject.RELIGION]: ["Kader İnancı", "Zekat ve Sadaka", "Din ve Hayat"]
    },
    '9': {
        [Subject.MATH]: ['Mantık', 'Kümeler', 'Denklem ve Eşitsizlikler', 'Üçgenler', 'Veri Analizi'],
        [Subject.PHYSICS]: ['Fizik Bilimine Giriş', 'Madde ve Özellikleri', 'Hareket ve Kuvvet', 'Enerji', 'Isı ve Sıcaklık'],
        [Subject.CHEMISTRY]: ['Kimya Bilimi', 'Atom ve Periyodik Sistem', 'Kimyasal Türler Arası Etkileşimler', 'Maddenin Halleri'],
        [Subject.BIOLOGY]: ['Yaşam Bilimi Biyoloji', 'Hücre', 'Canlılar Dünyası']
    },
    '10': {
        [Subject.MATH]: ['Sayma ve Olasılık', 'Fonksiyonlar', 'Polinomlar', 'İkinci Dereceden Denklemler', 'Dörtgenler'],
        [Subject.PHYSICS]: ['Elektrik ve Manyetizma', 'Basınç ve Kaldırma Kuvveti', 'Dalgalar', 'Optik'],
        [Subject.CHEMISTRY]: ['Kimyanın Temel Kanunları', 'Karışımlar', 'Asitler, Bazlar ve Tuzlar']
    },
    '11': {
        [Subject.MATH]: ['Trigonometri', 'Analitik Geometri', 'Fonksiyonlarda Uygulamalar', 'Çember ve Daire'],
        [Subject.PHYSICS]: ['Vektörler', 'Bağıl Hareket', 'Newton Hareket Yasaları', 'İş ve Enerji', 'Elektriksel Kuvvet'],
        [Subject.CHEMISTRY]: ['Modern Atom Teorisi', 'Gazlar', 'Sıvı Çözeltiler', 'Kimyasal Tepkimelerde Hız']
    },
    '12': {
        [Subject.MATH]: ["Logaritma", "Diziler", "Trigonometri II", "Limit ve Süreklilik", "Türev", "İntegral"],
        [Subject.PHYSICS]: ["Çembersel Hareket", "Basit Harmonik Hareket", "Dalga Mekaniği", "Modern Fizik"],
        [Subject.CHEMISTRY]: ["Kimya ve Elektrik", "Karbon Kimyasına Giriş", "Organik Bileşikler"],
        [Subject.BIOLOGY]: ["Genden Proteine", "Enerji Dönüşümleri", "Bitki Biyolojisi", "Canlılar ve Çevre"]
    }
};

const GENERAL_CULTURE_TOPICS: Record<string, { icon: any, topics: string[] }> = {
    'Sanat ve Estetik': {
        icon: Palette,
        topics: ['Rönesans Sanatı', 'Modern Sanat Akımları', 'Mimarinin Evrimi', 'Dünya Sinema Tarihi', 'Renk Teorisi']
    },
    'Bilim ve Gelecek': {
        icon: Rocket,
        topics: ['Uzay Madenciliği', 'Kuantum Fiziği Nedir?', 'Yapay Zeka Etiği', 'Geleceğin Şehirleri', 'Genetik Kodlama']
    },
    'Tarih ve Kültür': {
        icon: Library,
        topics: ['Antik Mısır Gizemleri', 'Türk Mitolojisi', 'Büyük Kaşifler', 'İpek Yolu Hikayeleri', 'Kayıp Uygarlıklar']
    },
    'Zihin ve Felsefe': {
        icon: Compass,
        topics: ['Stoacı Yaşam Biçimi', 'Sokratik Sorgulama', 'Mutluluk Bilimi', 'Zaman Algısı', 'Kritik Düşünme']
    }
};

const updateBoardTool: FunctionDeclaration = {
    name: 'updateBoard',
    description: 'Updates the holographic smartboard with visual content. MUST be used to show formulas, vocabulary, key points, or lists during the conversation.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            title: {
                type: Type.STRING,
                description: 'Title of the content (e.g., "Formül", "Vocabulary", "Önemli Tarih")'
            },
            content: {
                type: Type.STRING,
                description: 'The content to display. Can include math symbols like a^2 + b^2 or short text summaries.'
            },
            type: {
                type: Type.STRING,
                description: 'Type of content: "math" for formulas, "text" for definitions, "list" for bullet points.',
                enum: ["math", "text", "list", "code"]
            }
        },
        required: ['title', 'content', 'type']
    }
};

interface LiveTutorProps {
    startingTopic?: string | null;
    onTopicStarted?: () => void;
}

const LiveTutor: React.FC<LiveTutorProps> = ({ startingTopic, onTopicStarted }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [readyToStart, setReadyToStart] = useState(false);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [browsingGrade, setBrowsingGrade] = useState<string | null>(null);
  
  // Board State
  const [boardContent, setBoardContent] = useState<{title: string, content: string, type: string} | null>(null);
  
  // UI States
  const [showMenu, setShowMenu] = useState(false);
  const [menuMode, setMenuMode] = useState<'academic' | 'culture'>('academic');
  const [tutorMode, setTutorMode] = useState<'classic' | 'oral'>('classic'); // NEW: Mode Switcher
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [captions, setCaptions] = useState<string>(""); 
  const [showUpgrade, setShowUpgrade] = useState(false);

  const [robotState, setRobotState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [audioLevel, setAudioLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // --- USAGE TRACKING ---
  const [timeLeft, setTimeLeft] = useState(0); // seconds remaining
  const usageIntervalRef = useRef<number | null>(null);

  // Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isTurnCompleteRef = useRef(true);

  const currentUser = authService.getCurrentUser();
  const examType = currentUser?.examType || 'LGS';
  const plan = currentUser?.planType || 'free';
  
  const matrixStreams = useMemo(() => {
      const symbols = "∑π∫√∞∆θλ01≠≡≈{}<>;ΨΩβf(x)E=mc²H₂O";
      return Array.from({ length: 60 }).map((_, i) => {
          const depth = Math.random();
          return {
              id: i,
              left: Math.random() * 100,
              duration: 20 + (depth * 30),
              delay: Math.random() * -30,
              opacity: 0.02 + (depth * 0.15),
              size: 6 + (depth * 18),
              blur: (1 - depth) * 1.5,
              zIndex: Math.floor(depth * 5),
              content: Array.from({ length: 20 }).map(() => symbols.charAt(Math.floor(Math.random() * symbols.length))).join('')
          };
      });
  }, []);

  const floatingIcons = useMemo(() => [
    { Icon: Atom, top: '22%', left: '12%', delay: '0s', label: 'Bilim' },
    { Icon: Palette, top: '38%', left: '82%', delay: '1s', label: 'Sanat' },
    { Icon: Cpu, top: '68%', left: '18%', delay: '2s', label: 'Yapay Zeka' },
    { Icon: Globe, top: '18%', left: '78%', delay: '1.5s', label: 'Kültür' },
    { Icon: Binary, top: '12%', left: '35%', delay: '0.5s', label: 'Kodlama' },
    { Icon: Microscope, top: '75%', left: '80%', delay: '2.5s', label: 'Biyoloji' },
    { Icon: Sigma, top: '55%', left: '10%', delay: '3s', label: 'Matematik' },
    { Icon: Music, top: '82%', left: '45%', delay: '1.2s', label: 'Müzik' },
  ], []);

  useEffect(() => {
      if (startingTopic && !isConnected) {
          setActiveTopic(startingTopic);
          setReadyToStart(true);
      }
  }, [startingTopic, isConnected]);

  useEffect(() => { return () => { disconnect(); }; }, []);

  const handleStartInteraction = (mode: 'classic' | 'oral') => {
      // PRE-CHECK PLAN
      if (!usageService.checkLimit('liveMinutes')) {
          setShowUpgrade(true);
          return;
      }
      setTutorMode(mode);
      setReadyToStart(false);
      connect(mode);
      if (onTopicStarted) onTopicStarted();
  };

  const handleTopicSelection = (topic: string) => {
      setShowMenu(false);
      setSelectedSubject(selectedSubject); // Keep current subject context
      if (isConnected) disconnect();
      setActiveTopic(topic);
      setReadyToStart(true); 
  };

  const connect = async (mode: 'classic' | 'oral' = 'classic') => {
    try {
        setError(null);
        setCaptions("");
        setBoardContent(null);
        
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        inputAudioContextRef.current = new AudioContextClass({ sampleRate: 16000 });
        outputAudioContextRef.current = new AudioContextClass({ sampleRate: 24000 });
        
        if (outputAudioContextRef.current.state === 'suspended') {
            await outputAudioContextRef.current.resume();
        }

        analyserRef.current = outputAudioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 32;
        const gainNode = outputAudioContextRef.current.createGain();
        gainNode.connect(outputAudioContextRef.current.destination);

        const stream = await navigator.mediaDevices.getUserMedia({ 
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } 
        });
        
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const userName = currentUser?.name?.split(' ')[0] || "Öğrenci";
        
        let systemInstruction = "";

        if (mode === 'oral') {
            // --- ORAL EXAM INSTRUCTION (STRICT MODE) ---
            systemInstruction = `
            Sen zorlu, disiplinli ama adil bir Sözlü Sınav Öğretmenisin. Adın 'Robo Teacher'.
            Öğrencinin adı: "${userName}".
            
            MOD: SÖZLÜ SINAV (STRES YÖNETİMİ SİMÜLASYONU)
            
            KURALLAR:
            1. Tonun biraz daha ciddi ve resmi olmalı. Öğrenciyi hafif bir baskı altına alarak gerçek sınav stresine hazırla.
            2. Konu: "${activeTopic || 'Genel Tekrar'}". Bu konuda zorlayıcı sorular sor.
            3. Her cevaptan sonra, öğrencinin cevabını 100 üzerinden puanla (Sesli olarak söyle: "Puanın: 80").
            4. Cevap yanlışsa, doğruyu kısaca açıkla ve hemen yeni bir soruya geç. Vakit kaybetme.
            5. "updateBoard" aracını kullanarak puanı ve soruyu tahtaya yansıt.
            6. Öğrenciye ismiyle hitap ederek başla: "Sözlüye hoş geldin ${userName}, hazırsan başlıyoruz!"
            `;
        } else {
            // --- CLASSIC TUTOR INSTRUCTION ---
            systemInstruction = `Sen samimi, entelektüel, teşvik edici ve nazik bir 'Kadın Öğretmen'sin. Adın 'Robo Teacher'.
            Öğrencinin adı: "${userName}".
            
            GÖREVİN: Öğrenciyle sesli sohbet ederek ders anlatmak ve sorularını cevaplamak.
            
            ARAÇ KULLANIMI (ÇOK ÖNEMLİ):
            "updateBoard" adında bir aracın var. Konuşurken AKILLI TAHTAYI aktif olarak kullanmalısın.
            - Bir formül mü söylüyorsun? Hemen tahtaya yaz.
            - İngilizce yeni bir kelime mi öğretiyorsun? Tahtaya yaz.
            - Önemli bir tarih mi veriyorsun? Tahtaya yaz.
            - ASLA tahtayı boş bırakma. Görsel hafızaya hitap et.
            `;

            // --- BILINGUAL LOGIC ---
            const isEnglishDers = selectedSubject === Subject.ENGLISH || (activeTopic && ["Friendship", "Teen Life", "Kitchen", "Phone", "Internet", "Adventures", "Tourism", "Chores", "Science", "Natural Forces"].some(t => activeTopic.includes(t)));

            if (isEnglishDers) {
                systemInstruction += `
                DİKKAT: ŞU AN BİR İNGİLİZCE DERSİ ANLATIYORSUN.
                DİL ÖĞRETİM METODUN (BILINGUAL):
                1. Konuşmalarını hem İngilizce hem Türkçe dengeli bir şekilde yapmalısın.
                2. İngilizce bir cümle kurduğunda, hemen ardından Türkçe anlamını veya açıklamasını nazikçe ekle.
                3. Gramer kurallarını Türkçe açıkla ama örnek cümleleri mutlaka İngilizce ver.
                4. Kelime öğretirken "updateBoard" aracını kullanarak kelimeyi tahtaya yaz.
                `;
            } else if (menuMode === 'culture') {
                systemInstruction += ` Şu an 'Genel Kültür ve Sanat' modundaysın. Konuları hikaye anlatıcısı gibi, büyüleyici bir şekilde anlat.`;
            } else {
                const gradeStr = browsingGrade ? `${browsingGrade}. Sınıf` : "Öğrenci";
                systemInstruction += ` Şu an "${gradeStr}" seviyesindeki bir akademik müfredata odaklanıyorsun.`;
            }
            
            systemInstruction += ` GÖREV: Konuşma başladığında öğrenciye ismiyle hitap ederek nazik bir "Merhaba ${userName}" de.`;
            
            if (activeTopic) {
                systemInstruction += ` ÖNEMLİ GÖREV: Öğrenci seninle "${activeTopic}" konusunu konuşmak istiyor. Önce konuyu kısaca özetle, sonra merak uyandırıcı bir soru sor.`;
            }
        }

        const sessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-12-2025',
            callbacks: {
                onopen: () => {
                    setIsConnected(true);
                    setRobotState('listening');
                    processInputAudio(stream, sessionPromise);
                    startUsageTracking();
                },
                onmessage: (message: LiveServerMessage) => { handleServerMessage(message, sessionPromise); },
                onclose: () => { setIsConnected(false); setRobotState('idle'); stopUsageTracking(); },
                onerror: (e) => { setError("Bağlantı hatası."); disconnect(); }
            },
            config: {
                responseModalities: [Modality.AUDIO],
                systemInstruction: systemInstruction,
                speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } },
                tools: [{ functionDeclarations: [updateBoardTool] }],
                outputAudioTranscription: {},
            }
        });
        startVisualizer();
    } catch (e: any) { setError("Mikrofon izni gerekli."); }
  };

  const startUsageTracking = () => {
      const remaining = usageService.getRemaining('liveMinutes');
      if (remaining === 999) return; // Elite
      
      setTimeLeft(remaining * 60);
      usageIntervalRef.current = window.setInterval(() => {
          setTimeLeft(prev => {
              if (prev <= 1) {
                  disconnect();
                  setShowUpgrade(true);
                  return 0;
              }
              // Track in service every minute
              if (prev % 60 === 0) usageService.incrementUsage('liveMinutes', 1);
              return prev - 1;
          });
      }, 1000);
  };

  const stopUsageTracking = () => {
      if (usageIntervalRef.current) clearInterval(usageIntervalRef.current);
      usageIntervalRef.current = null;
  };

  const disconnect = () => {
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') inputAudioContextRef.current.close().catch(() => {});
    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') outputAudioContextRef.current.close().catch(() => {});
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    stopUsageTracking();
    setIsConnected(false);
    setRobotState('idle');
    setAudioLevel(0);
    setCaptions("");
    setBoardContent(null);
  };

  const processInputAudio = (stream: MediaStream, sessionPromise: Promise<any>) => {
      const ctx = inputAudioContextRef.current;
      if (!ctx) return;
      const source = ctx.createMediaStreamSource(stream);
      const processor = ctx.createScriptProcessor(4096, 1, 1);
      processor.onaudioprocess = (e) => {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcmBlob = createBlob(inputData);
          sessionPromise.then(session => { session.sendRealtimeInput({ media: pcmBlob }); });
      };
      source.connect(processor);
      processor.connect(ctx.destination);
  };

  const createBlob = (data: Float32Array): Blob => {
      const l = data.length;
      const int16 = new Int16Array(l);
      for (let i = 0; i < l; i++) int16[i] = data[i] * 32768;
      const uint8 = new Uint8Array(int16.buffer);
      let binary = '';
      for(let i=0; i<uint8.byteLength; i++) binary += String.fromCharCode(uint8[i]);
      return { data: btoa(binary), mimeType: 'audio/pcm;rate=16000' };
  };

  const handleServerMessage = async (message: LiveServerMessage, sessionPromise: Promise<any>) => {
      const serverContent = message.serverContent;
      
      // Handle Tool Calls (Board Update)
      if (message.toolCall) {
          console.log("Tool Call Received:", message.toolCall);
          const responses = [];
          
          for (const fc of message.toolCall.functionCalls) {
              if (fc.name === 'updateBoard') {
                  const args = fc.args as any;
                  setBoardContent({ title: args.title, content: args.content, type: args.type });
                  
                  // Add to response array
                  responses.push({
                      id: fc.id,
                      name: fc.name,
                      response: { result: { status: 'success' } }
                  });
              }
          }

          if (responses.length > 0) {
              sessionPromise.then(session => {
                  session.sendToolResponse({
                      functionResponses: responses
                  });
              });
          }
      }

      if (serverContent?.outputTranscription) {
          const text = serverContent.outputTranscription.text;
          if (text) {
              if (isTurnCompleteRef.current) { setCaptions(text); isTurnCompleteRef.current = false; }
              else { setCaptions(prev => prev + text); }
          }
      }
      if (serverContent?.modelTurn?.parts?.[0]?.inlineData) {
          const base64Audio = serverContent.modelTurn.parts[0].inlineData.data;
          if (base64Audio) { setRobotState('speaking'); await playAudioChunk(base64Audio); }
      }
      if (serverContent?.turnComplete) isTurnCompleteRef.current = true;
      if (serverContent?.interrupted) { stopAllAudio(); setRobotState('listening'); setCaptions(""); isTurnCompleteRef.current = true; }
  };

  const playAudioChunk = async (base64: string) => {
      const ctx = outputAudioContextRef.current;
      if (!ctx || !analyserRef.current) return;
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
      const dataInt16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(dataInt16.length);
      for(let i=0; i<dataInt16.length; i++) float32[i] = dataInt16[i] / 32768;
      const buffer = ctx.createBuffer(1, float32.length, 24000);
      buffer.copyToChannel(float32, 0);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(analyserRef.current);
      analyserRef.current.connect(ctx.destination);
      const currentTime = ctx.currentTime;
      if (nextStartTimeRef.current < currentTime) nextStartTimeRef.current = currentTime;
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += buffer.duration;
      sourcesRef.current.add(source);
      source.onended = () => {
          sourcesRef.current.delete(source);
          if (sourcesRef.current.size === 0) setRobotState('listening');
      };
  };

  const stopAllAudio = () => {
      sourcesRef.current.forEach(source => { try { source.stop(); } catch(e){} });
      sourcesRef.current.clear();
      nextStartTimeRef.current = 0;
  };

  const startVisualizer = () => {
      const update = () => {
          if (analyserRef.current) {
              const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
              analyserRef.current.getByteFrequencyData(dataArray);
              let sum = 0;
              for(let i=0; i<dataArray.length; i++) sum += dataArray[i];
              setAudioLevel(Math.min(1, (sum / dataArray.length) / 128));
          }
          animationFrameRef.current = requestAnimationFrame(update);
      };
      update();
  };

  const activeColor = {
    listening: '#22d3ee',
    thinking: '#a78bfa',
    speaking: '#38bdf8',
    idle: '#94a3b8'
  }[robotState];

  const displayedGrades = examType === 'YKS' ? ['9', '10', '11', '12'] : ['5', '6', '7', '8'];

  const formatTimeRemaining = (s: number) => {
      const mins = Math.floor(s / 60);
      const secs = s % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Background color dynamic based on mode
  const bgClass = tutorMode === 'oral' ? 'bg-[#1a0505]' : 'bg-[#02040a]';
  const overlayClass = tutorMode === 'oral' ? 'from-red-900/40 to-orange-900/40' : 'from-indigo-900/40 to-violet-900/40';

  return (
    <Layout title={tutorMode === 'oral' ? 'SÖZLÜ SINAV' : 'ROBO TEACHER'} noScroll>
        <UpgradeModal isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="Robo Teacher Sesli Görüşme" />
        
        <div className={`h-full relative overflow-hidden flex flex-col transition-colors duration-1000 ${bgClass}`}>
            <style>{`
              @keyframes matrixFall { from { transform: translateY(-110%); } to { transform: translateY(110vh); } }
              @keyframes screenBob { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
              @keyframes hologramFloat { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-15px) rotate(3deg); } }
              @keyframes hologramGlow { 0%, 100% { filter: drop-shadow(0 0 5px currentColor) brightness(1); opacity: 0.4; } 50% { filter: drop-shadow(0 0 15px currentColor) brightness(1.5); opacity: 0.8; } }
              .floating-container { animation: screenBob 8s ease-in-out infinite; }
              @keyframes scanline {
                0% { transform: translateY(-100%); opacity: 0; }
                50% { opacity: 1; }
                100% { transform: translateY(100%); opacity: 0; }
              }
              .scan-effect {
                position: absolute;
                top: 0; left: 0; right: 0; bottom: 0;
                overflow: hidden;
                pointer-events: none;
                border-radius: 1rem;
              }
              .scan-effect::after {
                content: '';
                position: absolute;
                top: 0; left: 0; right: 0; height: 50%;
                background: linear-gradient(to bottom, transparent, rgba(34, 211, 238, 0.1), transparent);
                animation: scanline 2s linear infinite;
              }
            `}</style>

            {/* Background Effects */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className={`absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-gradient-to-br ${overlayClass} via-transparent blur-[150px] transition-colors duration-1000`}></div>
                <div className="absolute bottom-[-100px] left-0 right-0 h-[300px] bg-gradient-to-t from-violet-600/20 via-cyan-500/10 to-transparent blur-[80px]"></div>
            </div>

            {/* Matrix Rain Layer */}
            {tutorMode !== 'oral' && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
                    {matrixStreams.map(stream => (
                        <div key={stream.id} className="absolute top-0 text-center font-mono font-black leading-none whitespace-pre-wrap select-none transition-all" style={{ left: `${stream.left}%`, animation: `matrixFall ${stream.duration}s linear infinite`, animationDelay: `${stream.delay}s`, opacity: stream.opacity, fontSize: `${stream.size}px`, color: '#c084fc', filter: `blur(${stream.blur}px)`, zIndex: stream.zIndex }}>
                            {stream.content.split('').map((char, ci) => <div key={ci} className="my-1">{char}</div>)}
                        </div>
                    ))}
                </div>
            )}

            {/* Floating Icons */}
            <div className="absolute inset-0 z-[3] pointer-events-none">
                {floatingIcons.map((item, i) => (
                    <div key={i} className="absolute flex flex-col items-center gap-1 transition-all duration-700" style={{ top: item.top, left: item.left, color: activeColor, animation: `hologramFloat 7s ease-in-out infinite, hologramGlow ${5 + Math.random() * 3}s ease-in-out infinite`, animationDelay: item.delay }}>
                        <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 shadow-xl"><item.Icon size={24} /></div>
                        <span className="text-[7px] font-black uppercase tracking-[0.2em] opacity-40 mt-1">{item.label}</span>
                    </div>
                ))}
            </div>

            {/* TOP INFO BAR (Member Status & Timer) */}
            <div className="absolute top-4 left-0 right-0 z-40 px-6 flex justify-between items-center pointer-events-none">
                <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 pointer-events-auto">
                    <div className={`w-2 h-2 rounded-full ${plan === 'elite' ? 'bg-amber-500 animate-pulse' : plan === 'pro' ? 'bg-purple-500' : 'bg-slate-500'}`}></div>
                    <span className="text-[10px] font-black text-white uppercase tracking-wider">{plan} ÜYELİK</span>
                </div>

                {isConnected && timeLeft > 0 && (
                    <div className="flex items-center gap-2 bg-red-500/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-red-500/50 pointer-events-auto animate-pulse">
                        <Clock size={14} className="text-red-400" />
                        <span className="text-xs font-mono font-bold text-red-100">{formatTimeRemaining(timeLeft)}</span>
                    </div>
                )}
            </div>

            {/* CURRICULUM MENU */}
            {showMenu && (
                <div className="absolute inset-0 z-50 bg-slate-900/95 backdrop-blur-xl flex flex-col animate-in fade-in slide-in-from-bottom-10">
                    <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 sticky top-0 z-10">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                {menuMode === 'academic' ? <BookOpen className="text-cyan-500" /> : <Sparkles className="text-violet-500" />}
                                {menuMode === 'academic' ? `${examType} Müfredatı` : 'Genel Kültür & Sanat'}
                            </h2>
                        </div>
                        <button onClick={() => { setShowMenu(false); setBrowsingGrade(null); setSelectedSubject(null); }} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={24} /></button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
                        <div className="flex gap-2 p-1 bg-slate-800 rounded-2xl mb-4">
                            <button onClick={() => {setMenuMode('academic'); setSelectedSubject(null);}} className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${menuMode === 'academic' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}>AKADEMİK</button>
                            <button onClick={() => {setMenuMode('culture'); setSelectedSubject(null);}} className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${menuMode === 'culture' ? 'bg-violet-600 text-white' : 'text-slate-400'}`}>GENEL KÜLTÜR</button>
                        </div>

                        {menuMode === 'academic' && (
                            <>
                                {!browsingGrade ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        {displayedGrades.map(g => (
                                            <button key={g} onClick={() => setBrowsingGrade(g)} className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700 flex flex-col items-center gap-2">
                                                <span className="text-2xl font-black text-white">{g}</span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase">Sınıf</span>
                                            </button>
                                        ))}
                                    </div>
                                ) : !selectedSubject ? (
                                    <div className="space-y-4">
                                        <button onClick={() => setBrowsingGrade(null)} className="flex items-center gap-2 text-slate-400 mb-4 text-xs font-bold bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700"><ArrowLeft size={14} /> Sınıflara Dön</button>
                                        <div className="grid grid-cols-1 gap-3">
                                            {Object.keys(FULL_CURRICULUM[browsingGrade] || {}).map(subject => (
                                                <button key={subject} onClick={() => setSelectedSubject(subject)} className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700 flex justify-between items-center group">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400"><Layers size={20} /></div>
                                                        <span className="font-bold text-slate-100">{subject}</span>
                                                    </div>
                                                    <ChevronRight className="text-slate-600 group-hover:text-cyan-400" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <button onClick={() => setSelectedSubject(null)} className="flex items-center gap-2 text-slate-400 mb-4 text-xs font-bold bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700"><ArrowLeft size={14} /> Derslere Dön</button>
                                        <div className="grid grid-cols-1 gap-2">
                                            {(FULL_CURRICULUM[browsingGrade][selectedSubject] || []).map(topic => (
                                                <button key={topic} onClick={() => handleTopicSelection(topic)} className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 text-left flex justify-between items-center group">
                                                    <span className="font-medium text-slate-200 text-sm">{topic}</span>
                                                    <Play className="text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" size={14} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                        {menuMode === 'culture' && (
                            <>
                                {!selectedSubject ? (
                                    <div className="grid grid-cols-1 gap-3">
                                        {Object.entries(GENERAL_CULTURE_TOPICS).map(([name, data]) => (
                                            <button key={name} onClick={() => setSelectedSubject(name)} className="bg-slate-800/60 p-5 rounded-2xl border border-slate-700 flex items-center gap-4 group">
                                                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400"><data.icon size={24} /></div>
                                                <div className="text-left">
                                                    <span className="font-bold text-slate-100 block">{name}</span>
                                                    <span className="text-[10px] text-slate-500 uppercase">{data.topics.length} Hazır Konu</span>
                                                </div>
                                                <ChevronRight className="text-slate-600 ml-auto" />
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <button onClick={() => setSelectedSubject(null)} className="flex items-center gap-2 text-slate-400 mb-4 text-xs font-bold bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700"><ArrowLeft size={14} /> Kategorilere Dön</button>
                                        <div className="grid grid-cols-1 gap-2">
                                            {GENERAL_CULTURE_TOPICS[selectedSubject].topics.map(topic => (
                                                <button key={topic} onClick={() => handleTopicSelection(topic)} className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 text-left flex justify-between items-center group">
                                                    <span className="font-medium text-slate-200 text-sm">{topic}</span>
                                                    <Zap className="text-violet-500" size={14} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* OVERLAYS */}
            {readyToStart && (
                <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
                    {plan === 'free' || plan === 'starter' ? (
                        <div className="bg-white/10 backdrop-blur-xl p-8 rounded-[2rem] border border-white/20 text-center max-w-xs space-y-4 mx-6">
                            <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto border border-red-500/30">
                                <MicOff size={32} />
                            </div>
                            <h3 className="text-white font-bold text-lg leading-tight">Robot Öğretmen Kapalı</h3>
                            <p className="text-slate-300 text-xs">Sesli görüşme özelliği sadece <span className="text-purple-400 font-bold">Pro</span> ve <span className="text-amber-400 font-bold">Elite</span> üyelerimiz içindir.</p>
                            <button onClick={() => setShowUpgrade(true)} className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2">
                                <Crown size={18} fill="currentColor" /> PAKETİNİ YÜKSELT
                            </button>
                            <button onClick={() => setReadyToStart(false)} className="text-xs text-slate-500 font-bold underline">Vazgeç</button>
                        </div>
                    ) : (
                        <div className="text-center space-y-6">
                            <div className="text-white px-6 mb-2">
                                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">{menuMode === 'academic' ? `${browsingGrade}. Sınıf` : 'Hazır Konu'}</p>
                                <p className="font-bold text-xl">{activeTopic}</p>
                            </div>

                            <div className="flex gap-4 justify-center">
                                {/* Classic Mode */}
                                <button onClick={() => handleStartInteraction('classic')} className="bg-indigo-600 text-white w-32 h-32 rounded-3xl shadow-[0_0_50px_rgba(79,70,229,0.4)] flex flex-col items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95 group border-2 border-indigo-500">
                                    <Play size={32} fill="currentColor" className="ml-1 group-hover:animate-pulse" />
                                    <span className="font-bold text-xs">DERS ANLAT</span>
                                </button>

                                {/* Oral Exam Mode */}
                                <button onClick={() => handleStartInteraction('oral')} className="bg-red-900 text-red-100 w-32 h-32 rounded-3xl shadow-[0_0_50px_rgba(220,38,38,0.4)] flex flex-col items-center justify-center gap-2 transition-transform hover:scale-105 active:scale-95 group border-2 border-red-500 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-red-600 opacity-20 group-hover:opacity-30 transition-opacity"></div>
                                    <Flame size={32} className="text-red-500 group-hover:animate-bounce" />
                                    <span className="font-bold text-xs relative z-10">SÖZLÜYE KALK!</span>
                                    <span className="text-[8px] bg-red-600 text-white px-2 rounded-full absolute top-3">STRES MODU</span>
                                </button>
                            </div>
                            
                            <button onClick={() => setReadyToStart(false)} className="text-slate-400 text-sm hover:text-white">Geri Dön</button>
                        </div>
                    )}
                </div>
            )}

            {/* --- SMART BOARD (HOLOGRAPHIC) --- */}
            {boardContent && !showMenu && (
                <div className="absolute top-20 right-4 z-20 w-64 md:w-80 bg-slate-900/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-4 shadow-[0_0_40px_rgba(34,211,238,0.2)] animate-in slide-in-from-right-10 duration-500">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-3 border-b border-cyan-500/30 pb-2">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]"></div>
                            <span className="text-xs font-black text-cyan-100 tracking-widest uppercase font-mono">{boardContent.title}</span>
                        </div>
                        <button onClick={() => setBoardContent(null)} className="text-slate-500 hover:text-white transition-colors"><X size={14}/></button>
                    </div>
                    
                    {/* Content Area with Key-based Animation */}
                    <div key={boardContent.content} className="relative min-h-[60px] animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="text-sm font-medium text-cyan-50 leading-relaxed max-h-60 overflow-y-auto no-scrollbar font-mono">
                            {boardContent.type === 'math' ? (
                                <MathText text={boardContent.content} className="text-cyan-200" />
                            ) : (
                                <div className="whitespace-pre-wrap">{boardContent.content}</div>
                            )}
                        </div>
                    </div>

                    {/* Holographic Scanline Overlay */}
                    <div className="scan-effect"></div>
                    
                    {/* Corner Accents */}
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-cyan-500 rounded-tl-lg"></div>
                    <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-cyan-500 rounded-tr-lg"></div>
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-cyan-500 rounded-bl-lg"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-cyan-500 rounded-br-lg"></div>
                </div>
            )}

            {/* Main Robot Face */}
            <div className={`flex-1 flex flex-col items-center justify-center z-10 relative floating-container transition-all duration-500 ${boardContent ? 'translate-x-[-10%] md:translate-x-[-15%]' : ''}`}>
                <RobotFace state={robotState} audioLevel={audioLevel} />
                {tutorMode === 'oral' && robotState === 'speaking' && (
                    <div className="absolute bottom-10 bg-red-600/20 text-red-200 px-4 py-1 rounded-full text-xs font-black animate-pulse border border-red-500/50">
                        ⚠️ SÖZLÜ SINAV MODU
                    </div>
                )}
            </div>

            {/* Bottom Panel */}
            <div className="w-full flex flex-col items-center z-30 pb-8 px-6 bg-gradient-to-t from-[#02040a] via-[#02040a]/80 to-transparent">
                {captions && (
                    <div className="w-full max-w-xl mb-4 animate-in slide-in-from-bottom-2">
                        <div className="bg-slate-900/90 backdrop-blur-md border border-indigo-500/20 p-4 rounded-2xl shadow-2xl w-full">
                            <div className="flex gap-3 items-start">
                                <div className="w-1 h-12 bg-indigo-500 rounded-full shrink-0"></div>
                                <div className="text-slate-100 text-sm font-medium leading-relaxed max-h-24 overflow-y-auto no-scrollbar">{captions}</div>
                            </div>
                        </div>
                    </div>
                )}

                <div className={`mb-3 text-[10px] font-mono font-bold uppercase tracking-widest px-4 py-1.5 rounded-full border bg-black/50 backdrop-blur-md ${robotState === 'idle' ? 'text-slate-400 border-slate-700' : robotState === 'listening' ? 'text-emerald-400 border-emerald-500/50' : robotState === 'thinking' ? 'text-violet-400 border-violet-500/50' : 'text-blue-400 border-blue-500/50'}`}>
                    {robotState === 'idle' ? 'BEKLİYOR' : robotState === 'listening' ? 'SENİ DİNLİYORUM' : robotState === 'thinking' ? 'DÜŞÜNÜYORUM' : 'ANLATIYORUM'}
                </div>

                <div className="flex items-center gap-6">
                    <button onClick={() => { setMenuMode('academic'); setShowMenu(true); }} disabled={isConnected} className={`w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center ${isConnected ? 'opacity-30 grayscale pointer-events-none' : 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/20'}`}><List size={20} /></button>
                    <button onClick={isConnected ? disconnect : () => setReadyToStart(true)} className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 shadow-xl flex items-center justify-center transition-all ${isConnected ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-indigo-500/20 border-indigo-400 text-indigo-400 animate-pulse'}`}>{isConnected ? <Power size={28} /> : <Mic size={28} />}</button>
                    <button onClick={() => { setMenuMode('culture'); setShowMenu(true); }} disabled={isConnected} className={`w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center ${isConnected ? 'opacity-30 grayscale pointer-events-none' : 'bg-violet-500/10 border-violet-500/50 text-violet-400 hover:bg-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.3)]'}`}><Sparkles size={20} /></button>
                </div>
            </div>
        </div>
    </Layout>
  );
};

export default LiveTutor;
