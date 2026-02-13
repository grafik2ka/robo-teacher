
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Subject } from '../types';
import { authService } from '../services/authService';
import { PlayCircle, ChevronRight, Clock, User, ArrowLeft, Search, Lock, Play, CheckCircle2, Circle, BookOpen } from 'lucide-react';

interface VideoLesson {
  id: string;
  title: string;
  teacher: string;
  duration: string;
  colorClass: string;
  youtubeId: string;
}

interface Topic {
  id: string;
  title: string;
  videos: VideoLesson[];
}

// --- LGS (8. Sınıf) MÜFREDATI ---
const LGS_LESSONS: Record<string, Topic[]> = {
  [Subject.MATH]: [
    {
      id: 'lgs_m1',
      title: 'Çarpanlar ve Katlar',
      videos: [
        { id: 'v_lgs_m1_1', title: 'EBOB EKOK Konu Anlatımı', teacher: 'Ahmet Hoca', duration: '25:30', colorClass: 'bg-blue-100 text-blue-600', youtubeId: 'dQw4w9WgXcQ' },
        { id: 'v_lgs_m1_2', title: 'Çarpanlar Yeni Nesil Soru Çözümü', teacher: 'Ahmet Hoca', duration: '18:45', colorClass: 'bg-blue-50 text-blue-500', youtubeId: 'video2' }
      ]
    },
    {
      id: 'lgs_m2',
      title: 'Üslü İfadeler',
      videos: [
        { id: 'v_lgs_m2_1', title: 'Üslü Sayılar Temel Kurallar', teacher: 'Mehmet Hoca', duration: '32:10', colorClass: 'bg-indigo-100 text-indigo-600', youtubeId: 'video3' }
      ]
    },
    {
      id: 'lgs_m3',
      title: 'Kareköklü İfadeler',
      videos: [
        { id: 'v_lgs_m3_1', title: 'Tam Kare Sayılar', teacher: 'Mehmet Hoca', duration: '15:00', colorClass: 'bg-indigo-50 text-indigo-500', youtubeId: 'video4' }
      ]
    }
  ],
  [Subject.SCIENCE]: [
    {
      id: 'lgs_s1',
      title: 'Mevsimler ve İklim',
      videos: [
        { id: 'v_lgs_s1_1', title: 'Mevsimlerin Oluşumu', teacher: 'Selin Hoca', duration: '28:00', colorClass: 'bg-green-100 text-green-600', youtubeId: 'video6' },
        { id: 'v_lgs_s1_2', title: 'İklim ve Hava Olayları', teacher: 'Selin Hoca', duration: '20:15', colorClass: 'bg-green-50 text-green-500', youtubeId: 'video7' }
      ]
    },
    {
      id: 'lgs_s2',
      title: 'DNA ve Genetik Kod',
      videos: [
        { id: 'v_lgs_s2_1', title: 'DNA Yapısı ve Eşlenmesi', teacher: 'Selin Hoca', duration: '35:00', colorClass: 'bg-emerald-100 text-emerald-600', youtubeId: 'video8' }
      ]
    }
  ],
  [Subject.TURKISH]: [
    {
        id: 'lgs_t1',
        title: 'Fiilimsiler',
        videos: [
            { id: 'v_lgs_t1_1', title: 'İsim Fiil, Sıfat Fiil, Zarf Fiil', teacher: 'Elif Hoca', duration: '40:10', colorClass: 'bg-red-100 text-red-600', youtubeId: 'video9' }
        ]
    },
    {
        id: 'lgs_t2',
        title: 'Cümlenin Ögeleri',
        videos: [
            { id: 'v_lgs_t2_1', title: 'Temel ve Yardımcı Ögeler', teacher: 'Elif Hoca', duration: '30:00', colorClass: 'bg-red-50 text-red-500', youtubeId: 'video10' }
        ]
    }
  ],
  [Subject.HISTORY]: [
      {
          id: 'lgs_h1',
          title: 'Bir Kahraman Doğuyor',
          videos: [
              { id: 'v_lgs_h1_1', title: 'Mustafa Kemal\'in Çocukluğu', teacher: 'Tarihçi Baba', duration: '20:00', colorClass: 'bg-orange-100 text-orange-600', youtubeId: 'video11' }
          ]
      }
  ],
  [Subject.ENGLISH]: [
      {
          id: 'lgs_e1',
          title: 'Unit 1: Friendship',
          videos: [
              { id: 'v_lgs_e1_1', title: 'Accepting and Refusing', teacher: 'Mr. English', duration: '15:00', colorClass: 'bg-purple-100 text-purple-600', youtubeId: 'video12' }
          ]
      }
  ],
  [Subject.RELIGION]: [
      {
          id: 'lgs_r1',
          title: 'Kader İnancı',
          videos: [
              { id: 'v_lgs_r1_1', title: 'Kader ve Kaza Kavramları', teacher: 'Din Kültürü TV', duration: '18:00', colorClass: 'bg-sky-100 text-sky-600', youtubeId: 'video_lgs_rel1' }
          ]
      },
      {
          id: 'lgs_r2',
          title: 'Zekat ve Sadaka',
          videos: [
              { id: 'v_lgs_r2_1', title: 'Zekat Kimlere Verilir?', teacher: 'Din Kültürü TV', duration: '22:00', colorClass: 'bg-sky-50 text-sky-500', youtubeId: 'video_lgs_rel2' }
          ]
      }
  ]
};

// --- YKS (TYT/AYT) MÜFREDATI ---
const YKS_LESSONS: Record<string, Topic[]> = {
  [Subject.MATH]: [
    {
      id: 'yks_m1',
      title: 'TYT - Temel Kavramlar',
      videos: [
        { id: 'v_yks_m1_1', title: 'Sayı Kümeleri ve İşlem Yeteneği', teacher: 'Matematik Köyü', duration: '45:00', colorClass: 'bg-blue-100 text-blue-600', youtubeId: 'video_yks_1' }
      ]
    },
    {
      id: 'yks_m2',
      title: 'AYT - Limit ve Süreklilik',
      videos: [
        { id: 'v_yks_m2_1', title: 'Limit Tanımı ve Özellikleri', teacher: 'İlyas Hoca', duration: '50:00', colorClass: 'bg-indigo-100 text-indigo-600', youtubeId: 'video_yks_2' },
        { id: 'v_yks_m2_2', title: '0/0 Belirsizliği', teacher: 'İlyas Hoca', duration: '35:00', colorClass: 'bg-indigo-50 text-indigo-500', youtubeId: 'video_yks_3' }
      ]
    },
    {
      id: 'yks_m3',
      title: 'AYT - Türev',
      videos: [
        { id: 'v_yks_m3_1', title: 'Türev Alma Kuralları', teacher: 'İlyas Hoca', duration: '60:00', colorClass: 'bg-blue-200 text-blue-800', youtubeId: 'video_yks_4' }
      ]
    }
  ],
  [Subject.PHYSICS]: [
    {
      id: 'yks_p1',
      title: 'TYT - Madde ve Özellikleri',
      videos: [
        { id: 'v_yks_p1_1', title: 'Özkütle ve Dayanıklılık', teacher: 'Fizikçi Mehmet', duration: '30:00', colorClass: 'bg-cyan-100 text-cyan-600', youtubeId: 'video_yks_5' }
      ]
    },
    {
      id: 'yks_p2',
      title: 'AYT - Çembersel Hareket',
      videos: [
        { id: 'v_yks_p2_1', title: 'Düzgün Çembersel Hareket', teacher: 'Fizikçi Mehmet', duration: '40:00', colorClass: 'bg-cyan-50 text-cyan-600', youtubeId: 'video_yks_6' }
      ]
    }
  ],
  [Subject.CHEMISTRY]: [
    {
      id: 'yks_c1',
      title: 'AYT - Modern Atom Teorisi',
      videos: [
        { id: 'v_yks_c1_1', title: 'Kuantum Sayıları', teacher: 'Kimya Adası', duration: '35:00', colorClass: 'bg-pink-100 text-pink-600', youtubeId: 'video_yks_7' }
      ]
    }
  ],
  [Subject.BIOLOGY]: [
    {
      id: 'yks_b1',
      title: 'AYT - Sinir Sistemi',
      videos: [
        { id: 'v_yks_b1_1', title: 'Nöron Yapısı ve İmpuls', teacher: 'Biyoloji Hocam', duration: '42:00', colorClass: 'bg-emerald-100 text-emerald-600', youtubeId: 'video_yks_8' }
      ]
    }
  ],
  [Subject.TURKISH]: [
    {
      id: 'yks_t1',
      title: 'TYT - Paragraf Taktikleri',
      videos: [
        { id: 'v_yks_t1_1', title: 'Ana Düşünce Bulma', teacher: 'Rüştü Hoca', duration: '25:00', colorClass: 'bg-red-100 text-red-600', youtubeId: 'video_yks_9' }
      ]
    }
  ],
  [Subject.LITERATURE]: [
    {
      id: 'yks_l1',
      title: 'AYT - Divan Edebiyatı',
      videos: [
        { id: 'v_yks_l1_1', title: 'Nazım Biçimleri', teacher: 'Edebiyatçı', duration: '55:00', colorClass: 'bg-rose-100 text-rose-600', youtubeId: 'video_yks_10' }
      ]
    }
  ],
  [Subject.HISTORY]: [
      {
          id: 'yks_h1',
          title: 'TYT - Tarih Bilimine Giriş',
          videos: [
              { id: 'v_yks_h1_1', title: 'Tarihin Tanımı ve Yöntemi', teacher: 'Tarih Obası', duration: '20:00', colorClass: 'bg-amber-100 text-amber-600', youtubeId: 'video_yks_h1' }
          ]
      },
      {
          id: 'yks_h2',
          title: 'AYT - Osmanlı Devleti',
          videos: [
              { id: 'v_yks_h2_1', title: 'Kuruluş Dönemi Padişahları', teacher: 'Tarih Obası', duration: '40:00', colorClass: 'bg-amber-50 text-amber-600', youtubeId: 'video_yks_h2' }
          ]
      }
  ],
  [Subject.GEOGRAPHY]: [
      {
          id: 'yks_geo1',
          title: 'TYT - Doğa ve İnsan',
          videos: [
              { id: 'v_yks_geo1_1', title: 'Coğrafyanın Bölümleri', teacher: 'Coğrafya Hocası', duration: '25:00', colorClass: 'bg-teal-100 text-teal-600', youtubeId: 'video_yks_geo1' }
          ]
      },
      {
          id: 'yks_geo2',
          title: 'TYT - İklim Bilgisi',
          videos: [
              { id: 'v_yks_geo2_1', title: 'Atmosfer ve Sıcaklık', teacher: 'Coğrafya Hocası', duration: '35:00', colorClass: 'bg-teal-50 text-teal-600', youtubeId: 'video_yks_geo2' }
          ]
      }
  ],
  [Subject.PHILOSOPHY]: [
      {
          id: 'yks_phi1',
          title: 'TYT - Felsefenin Alanı',
          videos: [
              { id: 'v_yks_phi1_1', title: 'Felsefi Düşüncenin Özellikleri', teacher: 'Felsefe Atölyesi', duration: '20:00', colorClass: 'bg-fuchsia-100 text-fuchsia-600', youtubeId: 'video_yks_phi1' }
          ]
      }
  ],
  [Subject.RELIGION]: [
      {
          id: 'yks_rel1',
          title: 'TYT - İnanç',
          videos: [
              { id: 'v_yks_rel1_1', title: 'Allah İnancı ve Tevhid', teacher: 'Din Kültürü TV', duration: '25:00', colorClass: 'bg-sky-100 text-sky-600', youtubeId: 'video_yks_rel1' }
          ]
      }
  ],
  [Subject.ENGLISH]: [
      {
          id: 'yks_eng1',
          title: 'YDT - Tense System',
          videos: [
              { id: 'v_yks_eng1_1', title: 'Present Tenses Overview', teacher: 'English Master', duration: '30:00', colorClass: 'bg-purple-100 text-purple-600', youtubeId: 'video_yks_eng1' }
          ]
      }
  ]
};

const Lessons: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);
  const [completedVideos, setCompletedVideos] = useState<string[]>([]);

  // Get User Exam Type to filter content
  const currentUser = authService.getCurrentUser();
  const examType = currentUser?.examType || 'LGS';
  
  // Select Data Source based on Exam Type
  const CURRENT_DATA = examType === 'YKS' ? YKS_LESSONS : LGS_LESSONS;
  
  // Dynamic Subject List based on available content
  const subjects = Object.keys(CURRENT_DATA) as Subject[];

  useEffect(() => {
    const saved = localStorage.getItem('completed_videos');
    if (saved) {
        try {
            setCompletedVideos(JSON.parse(saved));
        } catch (e) {
            console.error("Failed to parse completed videos", e);
        }
    }
  }, []);

  const toggleCompletion = (e: React.MouseEvent, videoId: string) => {
      e.stopPropagation();
      let newCompleted;
      if (completedVideos.includes(videoId)) {
          newCompleted = completedVideos.filter(id => id !== videoId);
      } else {
          newCompleted = [...completedVideos, videoId];
      }
      setCompletedVideos(newCompleted);
      localStorage.setItem('completed_videos', JSON.stringify(newCompleted));
  };

  const getSubjectColor = (subj: string) => {
      switch (subj) {
          case Subject.MATH: return 'bg-blue-50 border-blue-100 text-blue-600';
          case Subject.SCIENCE: return 'bg-green-50 border-green-100 text-green-600';
          case Subject.PHYSICS: return 'bg-cyan-50 border-cyan-100 text-cyan-600';
          case Subject.CHEMISTRY: return 'bg-pink-50 border-pink-100 text-pink-600';
          case Subject.BIOLOGY: return 'bg-emerald-50 border-emerald-100 text-emerald-600';
          case Subject.TURKISH: return 'bg-red-50 border-red-100 text-red-600';
          case Subject.LITERATURE: return 'bg-rose-50 border-rose-100 text-rose-600';
          case Subject.HISTORY: return 'bg-amber-50 border-amber-100 text-amber-600';
          case Subject.GEOGRAPHY: return 'bg-teal-50 border-teal-100 text-teal-600';
          case Subject.PHILOSOPHY: return 'bg-fuchsia-50 border-fuchsia-100 text-fuchsia-600';
          case Subject.RELIGION: return 'bg-sky-50 border-sky-100 text-sky-600';
          case Subject.ENGLISH: return 'bg-purple-50 border-purple-100 text-purple-600';
          default: return 'bg-white border-slate-200 text-slate-500';
      }
  };

  if (!selectedSubject) {
    return (
      <Layout title="KONU ANLATIM" subtitle={`${examType} Müfredatı`}>
        <div className="p-5 space-y-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm mb-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                  <BookOpen size={20} />
              </div>
              <div>
                  <h3 className="text-sm font-bold text-slate-800">Senin Derslerin ({examType})</h3>
                  <p className="text-xs text-slate-400">Sınav türüne uygun içerikler listeleniyor.</p>
              </div>
          </div>

          {/* Responsive Grid: 2 cols mobile, 3 tablet, 4 desktop */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {subjects.map((subj) => (
                <button
                    key={subj}
                    onClick={() => setSelectedSubject(subj)}
                    className={`p-6 rounded-3xl border flex flex-col items-center justify-center gap-3 transition-all active:scale-95 shadow-soft hover:shadow-md hover:scale-105 ${getSubjectColor(subj)}`}
                >
                    <div className="p-3 rounded-full bg-white shadow-sm">
                        <PlayCircle size={24} fill="currentColor" className="opacity-20 text-black" />
                    </div>
                    <span className="font-bold text-sm tracking-tight">{subj}</span>
                </button>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!selectedTopic) {
    const topics = CURRENT_DATA[selectedSubject as string] || [];
    
    return (
      <Layout title={selectedSubject.toUpperCase()}>
        <div className="p-4">
          <button 
            onClick={() => setSelectedSubject(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors text-sm font-bold bg-white px-3 py-2 rounded-lg border border-slate-100 shadow-sm w-fit"
          >
            <ArrowLeft size={16} />
            DERSLERE DÖN
          </button>

          {/* Responsive List: 1 col mobile, 2 cols desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topics.length > 0 ? (
                topics.map((topic) => {
                    // Calculate progress
                    const totalVideos = topic.videos.length;
                    const completedCount = topic.videos.filter(v => completedVideos.includes(v.id)).length;
                    const progress = totalVideos > 0 ? (completedCount / totalVideos) * 100 : 0;

                    return (
                        <div key={topic.id} className="bg-white rounded-2xl border border-slate-100 shadow-card overflow-hidden group hover:border-blue-200 transition-all">
                            <div 
                                onClick={() => setSelectedTopic(topic)}
                                className="p-5 flex items-center justify-between cursor-pointer"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="relative w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm overflow-hidden">
                                        <div className="absolute bottom-0 left-0 right-0 bg-blue-200 transition-all duration-500" style={{ height: `${progress}%`, opacity: 0.3 }}></div>
                                        <span className="relative z-10">{totalVideos}</span>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-base">{topic.title}</h3>
                                        <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1">
                                            {completedCount}/{totalVideos} Tamamlandı
                                            {completedCount === totalVideos && <CheckCircle2 size={10} className="text-green-500" />}
                                        </p>
                                    </div>
                                </div>
                                <ChevronRight className="text-slate-300 group-hover:text-blue-500 transition-colors" />
                            </div>
                        </div>
                    );
                })
            ) : (
                <div className="col-span-full text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
                     <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                        <Lock size={20} />
                     </div>
                     <h3 className="text-slate-600 font-bold text-sm">İçerik Hazırlanıyor</h3>
                     <p className="text-xs text-slate-400">Bu ders için videolar yakında eklenecek.</p>
                </div>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="VİDEO İZLE">
       <div className="flex flex-col h-full bg-slate-50">
            <div className="w-full bg-black aspect-video relative flex items-center justify-center sticky top-0 z-20 shadow-lg">
                {activeVideo ? (
                    <iframe 
                        className="w-full h-full" 
                        src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1`} 
                        title={activeVideo.title} 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowFullScreen
                    ></iframe>
                ) : (
                    <div className="text-center px-6">
                         <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-3 text-white">
                            <Play size={24} fill="white" />
                         </div>
                         <p className="text-white/70 font-medium text-sm">Videoyu seç ve izlemeye başla.</p>
                    </div>
                )}
                
                <button 
                    onClick={() => {
                        if (activeVideo) setActiveVideo(null);
                        else setSelectedTopic(null);
                    }}
                    className="absolute top-4 left-4 bg-white/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/40 transition-all"
                >
                    <ArrowLeft size={18} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 bg-white rounded-t-3xl -mt-4 relative z-10 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                {activeVideo && (
                    <div className="mb-6 pb-6 border-b border-slate-100 flex items-start justify-between gap-4">
                        <div>
                            <h1 className="text-lg font-bold text-slate-800 mb-2 leading-tight">{activeVideo.title}</h1>
                            <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                                <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
                                    <User size={12} />
                                    <span>{activeVideo.teacher}</span>
                                </div>
                                <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
                                    <Clock size={12} />
                                    <span>{activeVideo.duration}</span>
                                </div>
                            </div>
                        </div>
                        
                        <button 
                            onClick={(e) => toggleCompletion(e, activeVideo.id)}
                            className={`flex flex-col items-center justify-center gap-1 p-2 px-3 rounded-xl transition-all border shrink-0 ${
                                completedVideos.includes(activeVideo.id) 
                                ? 'bg-green-50 border-green-200 text-green-700' 
                                : 'bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100'
                            }`}
                        >
                            {completedVideos.includes(activeVideo.id) 
                                ? <CheckCircle2 size={24} className="fill-green-600 text-white" />
                                : <Circle size={24} />
                            }
                            <span className="text-[9px] font-bold">{completedVideos.includes(activeVideo.id) ? 'Tamamlandı' : 'Tamamla'}</span>
                        </button>
                    </div>
                )}

                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 pl-1 flex items-center justify-between">
                    <span>{selectedTopic.title}</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-1 rounded-full text-slate-500">
                        {selectedTopic.videos.filter(v => completedVideos.includes(v.id)).length} / {selectedTopic.videos.length}
                    </span>
                </h3>

                <div className="space-y-3 pb-24 grid grid-cols-1 md:grid-cols-2 gap-4 space-y-0">
                    {selectedTopic.videos.map((video) => {
                        const isPlaying = activeVideo?.id === video.id;
                        const isCompleted = completedVideos.includes(video.id);
                        
                        return (
                            <div
                                key={video.id}
                                onClick={() => setActiveVideo(video)}
                                className={`w-full flex items-center gap-3 p-3 rounded-2xl border transition-all text-left group cursor-pointer relative pr-12 ${
                                    isPlaying 
                                    ? 'bg-blue-50 border-blue-200 shadow-sm' 
                                    : isCompleted
                                        ? 'bg-slate-50 border-slate-100 opacity-90'
                                        : 'bg-white border-slate-100 hover:border-blue-200 hover:shadow-soft'
                                }`}
                            >
                                <div className={`w-20 aspect-video rounded-lg shrink-0 flex items-center justify-center relative overflow-hidden ${video.colorClass} bg-opacity-20`}>
                                    <PlayCircle size={20} className={isPlaying ? "text-blue-600" : "text-slate-400"} />
                                    {isCompleted && (
                                        <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center backdrop-blur-[1px]">
                                            <CheckCircle2 size={16} className="text-white drop-shadow-md" />
                                        </div>
                                    )}
                                </div>
                                
                                <div className="flex-1 min-w-0">
                                    <h4 className={`font-bold text-sm leading-snug mb-0.5 truncate ${
                                        isPlaying ? 'text-blue-700' : isCompleted ? 'text-slate-500 line-through' : 'text-slate-700'
                                    }`}>
                                        {video.title}
                                    </h4>
                                    <p className="text-[10px] text-slate-400">{video.duration} • {video.teacher}</p>
                                </div>

                                <button
                                    onClick={(e) => toggleCompletion(e, video.id)}
                                    className={`absolute right-3 p-2 rounded-full transition-colors z-10 ${
                                        isCompleted ? 'text-green-500 hover:text-green-600' : 'text-slate-300 hover:text-green-500'
                                    }`}
                                >
                                    {isCompleted ? <CheckCircle2 size={24} className="fill-green-100" /> : <Circle size={24} />}
                                </button>
                            </div>
                        )
                    })}
                </div>
            </div>
       </div>
    </Layout>
  );
};

export default Lessons;
