import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { User, SchoolAnnouncement, TeacherMessage } from '../types';
import { authService } from '../services/authService';
import { Megaphone, MessageSquare, Calendar, AlertCircle, Info, CheckCircle2, User as UserIcon, Clock } from 'lucide-react';

interface StudentMessagesProps {
  currentUser: User;
}

const StudentMessages: React.FC<StudentMessagesProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'school' | 'teachers'>('school');
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>([]);
  const [messages, setMessages] = useState<TeacherMessage[]>([]);

  useEffect(() => {
    if (currentUser.schoolId) {
        // Fetch School Announcements
        const schoolData = authService.getAnnouncements(currentUser.schoolId);
        setAnnouncements(schoolData);
        
        // Fetch Teacher Messages
        const teacherData = authService.getStudentMessages(currentUser.id);
        setMessages(teacherData);
    }
  }, [currentUser]);

  const getAnnouncementIcon = (type: string) => {
      switch (type) {
          case 'alert': return <AlertCircle size={20} className="text-red-500" />;
          case 'event': return <Calendar size={20} className="text-orange-500" />;
          default: return <Info size={20} className="text-blue-500" />;
      }
  };

  const getAnnouncementStyle = (type: string) => {
      switch (type) {
          case 'alert': return 'bg-red-50 border-red-100';
          case 'event': return 'bg-orange-50 border-orange-100';
          default: return 'bg-blue-50 border-blue-100';
      }
  };

  return (
    <Layout title="İLETİŞİM MERKEZİ" subtitle="Duyurular ve Mesajlar">
      <div className="p-5 pb-24 space-y-6">
        
        {/* Tabs */}
        <div className="flex p-1 bg-white border border-slate-100 rounded-xl shadow-soft">
            <button 
                onClick={() => setActiveTab('school')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'school' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <Megaphone size={16} />
                <span>Okul Duyuruları</span>
                {announcements.length > 0 && <span className="bg-red-500 text-white text-[9px] px-1.5 rounded-full">{announcements.length}</span>}
            </button>
            <button 
                onClick={() => setActiveTab('teachers')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-bold transition-all ${activeTab === 'teachers' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <MessageSquare size={16} />
                <span>Öğretmenler</span>
                {messages.length > 0 && <span className="bg-blue-500 text-white text-[9px] px-1.5 rounded-full">{messages.length}</span>}
            </button>
        </div>

        {/* --- SCHOOL ANNOUNCEMENTS --- */}
        {activeTab === 'school' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-left-4">
                {announcements.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200 opacity-60">
                        <Megaphone size={48} className="mx-auto text-slate-300 mb-2" />
                        <p className="text-slate-500 font-medium">Henüz bir okul duyurusu yok.</p>
                    </div>
                ) : (
                    announcements.map(ann => (
                        <div key={ann.id} className={`p-5 rounded-2xl border ${getAnnouncementStyle(ann.type)} shadow-sm relative overflow-hidden`}>
                            <div className="flex justify-between items-start mb-2 relative z-10">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-white rounded-full shadow-sm">
                                        {getAnnouncementIcon(ann.type)}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-sm">{ann.title}</h3>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{new Date(ann.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}</p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed mt-2 relative z-10 pl-1">
                                {ann.content}
                            </p>
                            
                            {/* Background Decoration */}
                            <div className="absolute top-0 right-0 -mt-2 -mr-2 opacity-5">
                                <Megaphone size={100} />
                            </div>
                        </div>
                    ))
                )}
            </div>
        )}

        {/* --- TEACHER MESSAGES --- */}
        {activeTab === 'teachers' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                {messages.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200 opacity-60">
                        <MessageSquare size={48} className="mx-auto text-slate-300 mb-2" />
                        <p className="text-slate-500 font-medium">Henüz öğretmen mesajı yok.</p>
                    </div>
                ) : (
                    messages.map(msg => (
                        <div key={msg.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-soft">
                            <div className="flex items-start gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                                    <UserIcon size={20} />
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-slate-800 text-sm">{msg.teacherName}</h4>
                                        <span className="text-[10px] text-slate-400 bg-slate-50 px-2 py-1 rounded-lg flex items-center gap-1">
                                            <Clock size={10} />
                                            {new Date(msg.createdAt).toLocaleDateString('tr-TR')}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-indigo-500 font-bold mt-0.5">Öğretmen</p>
                                </div>
                            </div>
                            
                            <div className="bg-slate-50 p-3 rounded-xl rounded-tl-none border border-slate-100 ml-4">
                                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    {msg.content}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        )}

      </div>
    </Layout>
  );
};

export default StudentMessages;