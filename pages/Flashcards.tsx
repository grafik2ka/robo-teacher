
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { User, FlashcardDeck, Flashcard } from '../types';
import { generateFlashcards } from '../services/geminiService';
import { Plus, Play, Trash2, ArrowLeft, RotateCw, Check, X, Sparkles, Layers, BookOpen, Loader2, Search, Zap } from 'lucide-react';

interface FlashcardsProps {
    currentUser: User;
}

const Flashcards: React.FC<FlashcardsProps> = ({ currentUser }) => {
    const [decks, setDecks] = useState<FlashcardDeck[]>([]);
    const [view, setView] = useState<'list' | 'create' | 'study'>('list');
    
    // Creation State
    const [newDeckTopic, setNewDeckTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    // Study State
    const [activeDeck, setActiveDeck] = useState<FlashcardDeck | null>(null);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    // Topic Suggestions (Dynamic based on Exam Type)
    const suggestions = currentUser.examType === 'YKS' 
        ? ['Edebiyat Akımları', 'Türev Kuralları', 'Hücre Bölünmeleri', 'Osmanlı Yükselme', 'Modern Fizik', 'Trigonometri']
        : ['Fiilimsiler', 'Kareköklü Sayılar', 'DNA ve Genetik', 'Milli Uyanış', 'Friendship Vocabulary', 'Üslü İfadeler'];

    useEffect(() => {
        const saved = localStorage.getItem(`flashcards_${currentUser.id}`);
        if (saved) {
            try {
                setDecks(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse flashcards", e);
                setDecks([]);
            }
        }
    }, [currentUser.id]);

    const saveDecks = (newDecks: FlashcardDeck[]) => {
        setDecks(newDecks);
        localStorage.setItem(`flashcards_${currentUser.id}`, JSON.stringify(newDecks));
    };

    const handleGenerate = async (topic?: string) => {
        const targetTopic = topic || newDeckTopic;
        if (!targetTopic.trim()) return;
        
        setIsGenerating(true);
        if (!topic) setNewDeckTopic(''); // Clear input if coming from manual type

        try {
            const cards = await generateFlashcards(targetTopic);
            
            if (cards && cards.length > 0) {
                const newDeck: FlashcardDeck = {
                    id: Date.now().toString(),
                    userId: currentUser.id,
                    title: targetTopic,
                    subject: 'Genel',
                    cards: cards,
                    createdAt: new Date().toISOString(),
                    masteryLevel: 0
                };
                saveDecks([newDeck, ...decks]);
                setView('list');
            } else {
                alert("Yapay zeka şu an kart oluşturamadı. Lütfen farklı bir konu deneyin.");
            }
        } catch (error) {
            alert("Bir hata oluştu. Lütfen tekrar deneyin.");
        } finally {
            setIsGenerating(false);
        }
    };

    const deleteDeck = (id: string) => {
        if (confirm("Bu desteyi silmek istediğine emin misin?")) {
            saveDecks(decks.filter(d => d.id !== id));
        }
    };

    const startStudy = (deck: FlashcardDeck) => {
        setActiveDeck(deck);
        setCurrentCardIndex(0);
        setIsFlipped(false);
        setView('study');
    };

    const handleCardResult = (known: boolean) => {
        if (!activeDeck) return;
        
        const updatedCards = [...activeDeck.cards];
        updatedCards[currentCardIndex] = {
            ...updatedCards[currentCardIndex],
            status: known ? 'mastered' : 'learning'
        };
        
        const updatedDeck = { ...activeDeck, cards: updatedCards };
        const deckIndex = decks.findIndex(d => d.id === activeDeck.id);
        
        if (deckIndex !== -1) {
            const newDecks = [...decks];
            newDecks[deckIndex] = updatedDeck;
            saveDecks(newDecks);
        }
        
        setActiveDeck(updatedDeck);

        // Next card logic
        setIsFlipped(false);
        if (currentCardIndex < activeDeck.cards.length - 1) {
            setTimeout(() => setCurrentCardIndex(prev => prev + 1), 300);
        } else {
            setTimeout(() => {
                alert("Harika! Bu desteyi tamamladın.");
                setView('list');
            }, 500);
        }
    };

    if (view === 'create') {
        return (
            <Layout title="YENİ KART SETİ">
                <div className="p-6 h-full flex flex-col max-w-md mx-auto relative overflow-y-auto no-scrollbar">
                    <button onClick={() => setView('list')} className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm text-slate-400 hover:text-slate-600 transition-all w-fit mb-6">
                        <ArrowLeft size={20} />
                    </button>
                    
                    <div className="text-center mb-8">
                        <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
                            {isGenerating ? <Loader2 size={40} className="animate-spin" /> : <Sparkles size={40} />}
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white">Deste Oluştur</h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm leading-relaxed">
                            {isGenerating ? "Hibrit sistem çalışıyor: Arşiv taranıyor ve eksikler AI ile tamamlanıyor..." : "Konuyu seçin, sistem arşivi ve yapay zekayı harmanlayarak size en iyi seti hazırlasın."}
                        </p>
                    </div>

                    {!isGenerating && (
                        <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                            {/* Manual Input */}
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    type="text" 
                                    value={newDeckTopic}
                                    onChange={(e) => setNewDeckTopic(e.target.value)}
                                    placeholder="Konu başlığı yaz..."
                                    className="w-full p-4 pl-12 bg-white dark:bg-slate-800 border-2 border-indigo-100 dark:border-slate-700 rounded-2xl text-base font-bold outline-none focus:border-indigo-500 transition-all shadow-sm text-slate-800 dark:text-white"
                                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                                />
                            </div>

                            {/* Suggestions Grid */}
                            <div>
                                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Zap size={14} className="text-orange-500" /> Popüler Konular
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {suggestions.map(s => (
                                        <button 
                                            key={s}
                                            onClick={() => handleGenerate(s)}
                                            className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all active:scale-95"
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button 
                                onClick={() => handleGenerate()}
                                disabled={!newDeckTopic.trim()}
                                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <Plus size={20} />
                                <span>KENDİ KONUNU OLUŞTUR</span>
                            </button>
                        </div>
                    )}

                    {isGenerating && (
                        <div className="flex-1 flex flex-col items-center justify-center py-12">
                            <div className="relative">
                                <div className="w-24 h-24 border-4 border-indigo-100 dark:border-slate-800 rounded-full"></div>
                                <div className="w-24 h-24 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
                            </div>
                            <p className="mt-6 text-indigo-600 dark:text-indigo-400 font-bold animate-pulse uppercase tracking-tighter text-sm">Zeka Havuzu taranıyor...</p>
                        </div>
                    )}
                </div>
            </Layout>
        );
    }

    if (view === 'study' && activeDeck) {
        const card = activeDeck.cards[currentCardIndex];
        const progress = ((currentCardIndex + 1) / activeDeck.cards.length) * 100;

        return (
            <Layout title={activeDeck.title.toUpperCase()} noScroll>
                <div className="h-full flex flex-col p-6 relative bg-slate-50 dark:bg-slate-900">
                    <style>{`
                        .perspective-1000 { perspective: 1000px; }
                        .transform-style-3d { transform-style: preserve-3d; }
                        .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
                        .rotate-y-180 { transform: rotateY(180deg); }
                    `}</style>

                    <div className="flex justify-between items-center mb-4">
                        <button onClick={() => setView('list')} className="p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm text-slate-400 hover:text-slate-600">
                            <X size={20}/>
                        </button>
                        <div className="text-xs font-black text-slate-400 uppercase tracking-widest">
                            {currentCardIndex + 1} / {activeDeck.cards.length}
                        </div>
                    </div>

                    <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full mb-8 overflow-hidden">
                        <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>

                    <div className="flex-1 flex items-center justify-center perspective-1000">
                        <div 
                            className={`relative w-full max-w-sm aspect-[4/5] transition-all duration-500 transform-style-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
                            onClick={() => setIsFlipped(!isFlipped)}
                        >
                            <div className="absolute inset-0 bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center p-10 backface-hidden border border-slate-100 dark:border-slate-700 text-center">
                                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl text-indigo-600 dark:text-indigo-400 mb-6">
                                    <Layers size={24} />
                                </div>
                                <h3 className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
                                    {card.front}
                                </h3>
                                <div className="mt-12 flex flex-col items-center gap-2 opacity-30">
                                    <RotateCw size={20} className="animate-spin-slow" />
                                    <span className="text-[10px] font-bold">Cevabı Gör</span>
                                </div>
                            </div>

                            <div className="absolute inset-0 bg-indigo-600 text-white rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center p-10 backface-hidden rotate-y-180 border-4 border-indigo-400 text-center">
                                <div className="text-lg md:text-xl font-bold leading-relaxed max-h-full overflow-y-auto no-scrollbar">
                                    {card.back}
                                </div>
                                <div className="mt-8 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest">
                                    Ön yüze dön
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-4 pb-4">
                        <button onClick={() => handleCardResult(false)} className="py-4 bg-white dark:bg-slate-800 border border-red-100 dark:border-red-900/30 text-red-500 rounded-2xl font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition-all">
                            <X size={20} strokeWidth={3} /> TEKRAR
                        </button>
                        <button onClick={() => handleCardResult(true)} className="py-4 bg-green-500 text-white rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-200 dark:shadow-none active:scale-95 transition-all">
                            <Check size={20} strokeWidth={3} /> BİLİYORUM
                        </button>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="EZBER KARTLARI">
            <div className="p-5 pb-24 space-y-6">
                
                <div 
                    onClick={() => setView('create')} 
                    className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-[2rem] text-white shadow-xl relative overflow-hidden cursor-pointer group active:scale-[0.98] transition-all"
                >
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:scale-150 transition-transform duration-700"></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div className="max-w-[70%]">
                            <h2 className="text-2xl font-black mb-1">Yeni Deste</h2>
                            <p className="text-indigo-100 text-xs font-medium leading-relaxed">Arşivden ve yapay zekadan en iyi bilgileri toplayıp getirsin.</p>
                        </div>
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/30 shadow-lg">
                            <Plus size={32} />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="font-black text-slate-700 dark:text-slate-300 flex items-center gap-2 text-sm uppercase tracking-wider">
                            <Layers size={18} className="text-indigo-500" /> 
                            Kaydettiğim Desteler ({decks.length})
                        </h3>
                    </div>

                    {decks.length === 0 ? (
                        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-700">
                            <BookOpen size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                            <h4 className="text-slate-800 dark:text-white font-bold">Deste Havuzu Boş</h4>
                            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Öğrenmek istediğin konuyu yaz, biz hazırlayalım.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-3">
                            {decks.map(deck => (
                                <div 
                                    key={deck.id} 
                                    className="bg-white dark:bg-slate-800 p-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between group hover:border-indigo-200 dark:hover:border-indigo-900 transition-all"
                                >
                                    <div onClick={() => startStudy(deck)} className="flex-1 cursor-pointer">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-bold text-slate-800 dark:text-white">{deck.title}</h4>
                                            <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-[9px] font-black uppercase">
                                                {deck.cards.length} KART
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-medium">
                                            {new Date(deck.createdAt).toLocaleDateString('tr-TR')} tarihinde oluşturuldu.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => startStudy(deck)} 
                                            className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                                        >
                                            <Play size={18} fill="currentColor" />
                                        </button>
                                        <button 
                                            onClick={() => deleteDeck(deck.id)} 
                                            className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default Flashcards;
