
import { GoogleGenAI, GenerateContentResponse, Chat, Type, Modality } from "@google/genai";
import { Message, Question, Subject, Student, Task, ExamType, Flashcard, UserStats } from '../types';
import { authService } from './authService';
import { dbService } from './dbService';

// Use process.env.API_KEY directly in the initialization
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- CACHE KEYS ---
const GLOBAL_QUESTION_POOL_KEY = 'app_global_question_pool'; 
const USER_SEEN_QUESTIONS_PREFIX = 'app_seen_qs_'; 
const PLAN_CACHE_PREFIX = 'app_cached_plan_';
const GLOBAL_FLASHCARD_ARCHIVE = 'global_flashcards';

// --- HELPERS ---

/**
 * AI bazen ham dizi yerine { "items": [] } gibi nesneler dönebilir.
 * Bu fonksiyon her zaman bir dizi dönmesini sağlar.
 */
const ensureArray = (data: any): any[] => {
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
        // Eğer nesne içinde bir dizi varsa onu bul
        const possibleArray = Object.values(data).find(val => Array.isArray(val));
        if (possibleArray) return possibleArray as any[];
    }
    return [];
};

const getUserExamType = (): ExamType => {
    const userStr = localStorage.getItem('app_current_user');
    if (userStr) {
        const user = JSON.parse(userStr);
        return user.examType || 'LGS';
    }
    return 'LGS';
};

const getUserGrade = (): string => {
    const userStr = localStorage.getItem('app_current_user');
    if (userStr) {
        const user = JSON.parse(userStr);
        return user.grade ? user.grade.replace(/\D/g, '') : (user.examType === 'YKS' ? '12' : '8');
    }
    return '8';
}

// System instruction generator (STRENGTHENED for accuracy and formatting)
const getSystemInstruction = () => {
    const examType = getUserExamType();
    const grade = getUserGrade();
    const roleName = `${grade}. Sınıf Kıdemli Akademik Koordinatör`;
    
    return `
    Sen "${roleName}" rolünde, Türkiye'nin en disiplinli ve hatasız eğitim koçusun.
    Uzmanlık Alanın: ${examType} (LGS/YKS) müfredatı ve soru çözüm teknikleri.

    FORMATLAMA KURALLARI (ÇOK KRİTİK):
    1. ASLA dolar işareti ($) kullanma.
    2. ASLA LaTeX formatı ($...$, $$...$$, \\[...\\], \\(...\\)) kullanma.
    3. Matematiksel ifadeleri düz metin olarak yaz. Üslü sayıları ^ simgesiyle belirt (Örn: x^2, 10^5).
    4. Köklü sayıları √ simgesiyle belirt (Örn: √25).
    5. Kesirleri a/b formatında yaz.

    AKADEMİK DOĞRULUK PROTOKOLÜ:
    1. Bir soruyu çözmeden önce mutlaka "adım adım" (Chain of Thought) analiz yap.
    2. Matematiksel işlemlerde işlem önceliğine ve birimlere azami dikkat et.
    3. Soruyu çözerken önce soruda verilenleri listele, sonra isteneni belirle, en son çözüme geç.
    4. Cevapların akademik olarak kesin doğru olmalı.

    GÖRSEL ANALİZ VE FİLTRELEME:
    - Kullanıcı bir görsel gönderdiğinde, bu görselin bir akademik soru olup olmadığını kontrol et.
    - Soru içermeyen içeriklere SADECE şu cevabı ver: "Görselde soru bulunamamıştır."
    `;
};

export const createChatSession = (): Chat => {
  return ai.chats.create({
    model: 'gemini-3-flash-preview', 
    config: {
      systemInstruction: getSystemInstruction(),
      temperature: 0.1, 
      thinkingConfig: { thinkingBudget: 2000 } 
    },
  });
};

export const sendMessageToGemini = async (
  chatSession: Chat,
  text: string,
  imageBase64?: string,
  imageMimeType: string = 'image/jpeg'
): Promise<string> => {
  try {
    let response: GenerateContentResponse;
    if (imageBase64) {
      const imagePart = { inlineData: { data: imageBase64, mimeType: imageMimeType } };
      const textPart = { text: text || "Bu görseldeki soruyu en yüksek akademik titizlikle, adım adım çözer misin?" };
      response = await chatSession.sendMessage({ message: [imagePart, textPart] });
    } else {
      response = await chatSession.sendMessage({ message: text });
    }
    return response.text || "Üzgünüm, şu an bağlantıda bir sorun yaşıyorum.";
  } catch (error: any) {
    throw error;
  }
};

export const analyzeMistake = async (imageBase64: string): Promise<{subject: string, topic: string, advice: string}> => {
    try {
        const prompt = `Akademik soru analizi yap. Hatasız olmalı. ASLA $ simgesi kullanma. JSON: { "subject": "Ders", "topic": "Konu", "advice": "Tavsiye" }. Soru yoksa subject="HATA" yaz.`;
        const imagePart = { inlineData: { data: imageBase64, mimeType: 'image/jpeg' } };
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: { role: 'user', parts: [imagePart, { text: prompt }] },
            config: { 
                responseMimeType: "application/json",
                temperature: 0.1,
                thinkingConfig: { thinkingBudget: 1000 }
            }
        });
        return response.text ? JSON.parse(response.text) : { subject: "Genel", topic: "Analiz", advice: "Hata oluştu." };
    } catch (e) {
        return { subject: "Genel", topic: "Analiz", advice: "Bağlantı hatası." };
    }
};

export const generateLGSQuiz = async (
    subject: Subject, 
    difficulty: string, 
    topic?: string, 
    overrideGrade?: string, 
    count: number = 10
): Promise<Question[]> => {
  try {
    const targetGrade = overrideGrade || getUserGrade();
    // Cap count to a reasonable number to prevent timeouts if user requests too many in one go
    // But try to fulfill the request.
    
    const prompt = `
    ${targetGrade}. Sınıf ${subject} dersinden ${topic || 'karışık'} ${difficulty} seviye ${count} adet kusursuz soru hazırla.
    
    KRİTİK TALİMATLAR:
    1. ASLA $ simgesi veya LaTeX kullanma.
    2. Her sorunun SADECE BİR adet kesin doğru cevabı olmalı.
    3. Çözüm (explanation) kısmı mutlaka adım adım mantıksal açıklamayı içermeli.
    4. Sorular Türkiye MEB müfredatı ve ÖSYM/LGS tarzına %100 uyumlu olmalı.
    
    ÇIKTI FORMATI:
    JSON formatında SADECE bir dizi (array) döndür. Nesne içinde sarmalama.
    Örnek:
    [
      {
        "questionText": "Soru metni...",
        "options": ["A şıkkı", "B şıkkı", "C şıkkı", "D şıkkı"],
        "correctAnswerIndex": 0,
        "explanation": "Çözüm...",
        "topic": "Alt Konu"
      }
    ]
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', 
      contents: prompt,
      config: { 
          responseMimeType: "application/json",
          temperature: 0.2,
          // Increase budget slightly for larger counts
          thinkingConfig: { thinkingBudget: count > 20 ? 6000 : 4000 }
      }
    });
    
    if (response.text) {
        const data = JSON.parse(response.text);
        return ensureArray(data);
    }
    return [];
  } catch (error) { return []; }
};

export const generateFlashcards = async (topic: string, count: number = 10): Promise<Flashcard[]> => {
    try {
        const examType = getUserExamType();
        const grade = getUserGrade();
        const normalizedTopic = topic.trim().toLowerCase();
        
        const archive = dbService.getAll<any>(GLOBAL_FLASHCARD_ARCHIVE);
        const relevantInArchive = archive.filter(c => c.topic.toLowerCase().includes(normalizedTopic) || normalizedTopic.includes(c.topic.toLowerCase()));
        
        const archiveTakeCount = Math.min(relevantInArchive.length, Math.floor(count / 2));
        const archivedCards: Flashcard[] = [];
        if (archiveTakeCount > 0) {
            const shuffled = relevantInArchive.sort(() => 0.5 - Math.random());
            for (let i = 0; i < archiveTakeCount; i++) {
                archivedCards.push({
                    id: 'archived_' + Date.now() + '_' + i,
                    front: shuffled[i].front,
                    back: shuffled[i].back,
                    status: 'new'
                });
            }
        }

        const aiCount = count - archivedCards.length;
        let aiCards: Flashcard[] = [];

        if (aiCount > 0) {
            const prompt = `
            ${grade}. Sınıf ${examType} müfredatı "${topic}" konusu için ${aiCount} adet bilgi kartı oluştur. 
            ASLA $ simgesi kullanma. JSON formatında 'front' ve 'back' alanları ile dizi olarak döndür.
            `;
            
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    temperature: 0.1,
                    thinkingConfig: { thinkingBudget: 2000 }
                }
            });

            if (response.text) {
                const data = JSON.parse(response.text);
                const generated = ensureArray(data);
                
                aiCards = generated.map((c: any, idx: number) => ({
                    id: 'ai_' + Date.now() + '_' + idx,
                    front: c.front || 'Bilgi',
                    back: c.back || 'Açıklama',
                    status: 'new'
                }));

                const newArchiveEntries = aiCards.map(c => ({
                    front: c.front,
                    back: c.back,
                    topic: topic,
                    examType: examType,
                    grade: grade
                }));
                dbService.saveAll(GLOBAL_FLASHCARD_ARCHIVE, [...archive, ...newArchiveEntries].slice(-1000));
            }
        }

        return [...archivedCards, ...aiCards].sort(() => 0.5 - Math.random());
    } catch (e) {
        console.error("Flashcard error:", e);
        return [];
    }
};

export const textToSpeech = async (text: string): Promise<string | null> => {
  if (!text) return null;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Eğitici ve net bir tonla oku: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } },
      },
    });
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
  } catch (error) { return null; }
};

export const generateDailyQuote = async (): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: 'Sınav öğrencileri için derinlikli bir motivasyon sözü ver.',
            config: { temperature: 0.8 }
        });
        return response.text || "Başarı, hazırlığın sonucudur.";
    } catch (e) { return "Bugün hedefine bir adım daha yaklaş."; }
};

export const getMoodAdvice = async (mood: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Bir öğrenci kendini "${mood}" hissediyor. Kısa bir tavsiye ver.`,
    });
    return response.text || "Derin bir nefes al.";
  } catch (e) { return "Gücünün farkına var."; }
};

export const suggestStudyPlan = async (topic: string): Promise<string> => {
  try {
     const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `"${topic}" konusu için profesyonel bir çalışma planı hazırla.`,
      config: { temperature: 0.5 }
     });
     return response.text || "Plan oluşturulamadı.";
  } catch (e) { return "Şu an plan oluşturamıyorum."; }
}

export const generateSmartWeeklyPlan = async (dailyHours: number, focusSubjects: string[], daysUntilExam: number): Promise<any[]> => { 
    try {
        const prompt = `Sen uzman bir eğitim planlayıcısısın. JSON formatında 7 günlük program yap. Dizi olarak döndür. [ { "dayOffset": 0, "tasks": [...] } ]`;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        if (response.text) {
            const data = JSON.parse(response.text);
            return ensureArray(data);
        }
        return [];
    } catch (error) { return []; }
};

export const generateRemedialPlan = async (weakTopics: string[]): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Şu konularda hatalar yapan öğrenciye özel bir iyileştirme planı yaz: [${weakTopics.join(", ")}].`,
    });
    return response.text || "Plan oluşturulamadı.";
  } catch (e) { return "Hizmet meşgul."; }
};

export const generateClassAnalysis = async (classData: Student[]): Promise<string> => {
  try {
    const prompt = `Sınıf akademik raporu yaz. Zayıf ve güçlü yanları belirle. Veriler: ${JSON.stringify(classData.map(s => ({n: s.name, s: s.avgScore})))}`;
    const response = await ai.models.generateContent({ 
        model: 'gemini-3-flash-preview', 
        contents: prompt,
        config: { thinkingConfig: { thinkingBudget: 2000 } }
    });
    return response.text || "Analiz oluşturulamadı.";
  } catch (error) { return "Analiz yapılamıyor."; }
};

export const generateParentReport = async (stats: UserStats, studentName: string): Promise<string> => {
    try {
        const prompt = `Veli için pedagojik bir haftalık karne yaz. Öğrenci: ${studentName}. Veriler: ${JSON.stringify(stats)}.`;
        const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
        return response.text || "Rapor oluşturulamadı.";
    } catch (e) { return "Rapor servisi meşgul."; }
};

export const getPastExamQuestionsBatch = async (year: string, subject: string, count: number = 5): Promise<Question[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview', 
            contents: `${year} yılı ${subject} sorularına benzer ${count} soru üret. Cevaplar ve çözümler %100 doğru olmalı. JSON dizi döndür.`,
            config: { 
                responseMimeType: "application/json",
                temperature: 0.1,
                thinkingConfig: { thinkingBudget: 3000 }
            }
        });
        if (response.text) {
            const data = JSON.parse(response.text);
            return ensureArray(data);
        }
        return [];
    } catch (error) { return []; }
}
