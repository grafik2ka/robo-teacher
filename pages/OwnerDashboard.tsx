
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { User, SystemLog, UserRole } from '../types';
import { authService } from '../services/authService';
import { dbService } from '../services/dbService';
import { 
    LayoutDashboard, Users, ShieldAlert, Activity, Server, 
    Search, RefreshCw, Trash2, Check, X, Edit, ExternalLink,
    Terminal, Save, Filter, Lock, Database, FileCode,
    Cpu, Zap, BarChart2, AlertCircle, CheckCircle2, UserPlus, KeyRound
} from 'lucide-react';

// --- VISUAL COMPONENTS ---

const MetricCard = ({ title, value, subtext, icon: Icon, color }: any) => (
    <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden group">
        <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
            <Icon size={64} />
        </div>
        <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
                <div className={`p-2 rounded-lg ${color} bg-opacity-20 text-current`}>
                    <Icon size={18} />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</span>
            </div>
            <h3 className="text-2xl font-black text-white mb-1">{value}</h3>
            {subtext && <p className="text-xs font-medium text-slate-500">{subtext}</p>}
        </div>
    </div>
);

interface LogItemProps {
    log: SystemLog;
    onResolve: (id: string) => void;
}

const LogItem: React.FC<LogItemProps> = ({ log, onResolve }) => (
    <div className={`flex items-start gap-3 p-3 rounded-lg border mb-2 font-mono text-xs ${
        log.type === 'error' ? 'bg-red-900/20 border-red-900/50 text-red-300' :
        log.type === 'warning' ? 'bg-orange-900/20 border-orange-900/50 text-orange-300' :
        log.type === 'success' ? 'bg-green-900/20 border-green-900/50 text-green-300' :
        'bg-slate-800 border-slate-700 text-slate-400'
    }`}>
        <div className="mt-0.5 shrink-0">
            {log.type === 'error' ? <AlertCircle size={14} /> : log.type === 'success' ? <CheckCircle2 size={14} /> : <Terminal size={14} />}
        </div>
        <div className="flex-1">
            <div className="flex justify-between">
                <span className="font-bold">{log.message}</span>
                <span className="opacity-50">{new Date(log.timestamp).toLocaleTimeString()}</span>
            </div>
            {log.details && <div className="mt-1 opacity-70 break-all">{log.details}</div>}
            <div className="mt-2 flex justify-between items-center opacity-50">
                <span>User: {log.user || 'System'}</span>
                {log.status === 'pending' && <button onClick={() => onResolve(log.id)} className="hover:text-white underline">Çözüldü İşaretle</button>}
            </div>
        </div>
    </div>
);

// --- MODAL FOR USER EDIT ---
const UserEditModal: React.FC<{ user: User, onClose: () => void, onSave: (u: Partial<User>) => void }> = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState({ ...user });
    const [password, setPassword] = useState('');

    const handleSave = () => {
        const updates: Partial<User> = { ...formData };
        if (password) updates.password = password;
        onSave(updates);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="bg-slate-900 w-full max-w-lg rounded-2xl border border-slate-700 shadow-2xl overflow-hidden">
                <div className="p-5 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="font-bold text-white flex items-center gap-2"><Edit size={18} /> Kullanıcı Düzenle</h3>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-white" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Ad Soyad / Kurum Adı</label>
                        <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white text-sm focus:border-indigo-500 outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Kullanıcı Adı</label>
                            <input type="text" value={formData.username} disabled className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-slate-400 text-sm cursor-not-allowed" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-1">Rol</label>
                            <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as UserRole})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white text-sm outline-none">
                                <option value="student">Öğrenci</option>
                                <option value="teacher">Öğretmen</option>
                                <option value="school_admin">Okul Yöneticisi</option>
                                <option value="owner">Admin (Owner)</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Yeni Şifre (Değiştirmek için doldurun)</label>
                        <input type="text" value={password} onChange={e => setPassword(e.target.value)} placeholder="Şifreyi sıfırla..." className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white text-sm focus:border-indigo-500 outline-none" />
                    </div>
                    <div className="flex items-center gap-4 pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={formData.status === 'active'} onChange={() => setFormData({...formData, status: 'active'})} className="accent-green-500" />
                            <span className="text-sm text-slate-300">Aktif</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={formData.status === 'pending'} onChange={() => setFormData({...formData, status: 'pending'})} className="accent-orange-500" />
                            <span className="text-sm text-slate-300">Onay Bekliyor</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" checked={formData.status === 'rejected'} onChange={() => setFormData({...formData, status: 'rejected'})} className="accent-red-500" />
                            <span className="text-sm text-slate-300">Engelli</span>
                        </label>
                    </div>
                </div>
                <div className="p-5 border-t border-slate-800 bg-slate-800/50 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white">İptal</button>
                    <button onClick={handleSave} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-bold shadow-lg">Değişiklikleri Kaydet</button>
                </div>
            </div>
        </div>
    );
}

const OwnerDashboard: React.FC<{ currentUser: User, activeTab: string }> = ({ currentUser }) => {
    const [activeSection, setActiveSection] = useState<'overview' | 'users' | 'api' | 'logs' | 'database'>('overview');
    const [users, setUsers] = useState<User[]>([]);
    const [logs, setLogs] = useState<SystemLog[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    
    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState<string>('all');

    // Stats
    const [apiStats, setApiStats] = useState({ totalTokens: 0, totalRequests: 0, totalCost: "0" });
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [dbJson, setDbJson] = useState('');

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000); // Auto-refresh logs/stats
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        let res = users;
        if (roleFilter !== 'all') {
            res = res.filter(u => u.role === roleFilter);
        }
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            res = res.filter(u => u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q));
        }
        setFilteredUsers(res);
    }, [users, roleFilter, searchQuery]);

    const loadData = () => {
        const allUsers = authService.getAllUsers();
        setUsers(allUsers);
        setLogs(authService.getSystemLogs());
        setApiStats(authService.getGlobalAPIUsage());
        setDbJson(dbService.exportJSON());
    };

    const handleImpersonate = (userId: string) => {
        if(confirm('Bu kullanıcının paneline geçiş yapmak üzeresiniz. Admin oturumunuz sonlanacak.')) {
            authService.impersonateUser(userId);
        }
    };

    const handleDeleteUser = (userId: string) => {
        if(confirm('Kullanıcıyı ve tüm verilerini silmek istediğinize emin misiniz?')) {
            authService.deleteUser(userId);
            loadData();
        }
    };

    const handleUpdateUser = (updates: Partial<User>) => {
        if (editingUser) {
            authService.updateUser(editingUser.id, updates);
            setEditingUser(null);
            loadData();
        }
    };

    const resolveLog = (id: string) => {
        authService.resolveSystemLog(id);
        loadData();
    };

    return (
        <Layout title="SİSTEM YÖNETİMİ" noScroll>
            {editingUser && <UserEditModal user={editingUser} onClose={() => setEditingUser(null)} onSave={handleUpdateUser} />}

            <div className="flex h-full bg-slate-950 text-slate-200 overflow-hidden font-sans">
                
                {/* SIDEBAR */}
                <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-20">
                    <div className="p-6 flex items-center gap-3 text-indigo-400">
                        <ShieldAlert size={28} />
                        <div>
                            <h1 className="font-black text-lg leading-none tracking-tighter">GOD MODE</h1>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Admin Paneli</p>
                        </div>
                    </div>
                    
                    <nav className="flex-1 px-3 space-y-1">
                        {[
                            { id: 'overview', label: 'Genel Durum', icon: LayoutDashboard },
                            { id: 'users', label: 'Kullanıcılar', icon: Users },
                            { id: 'api', label: 'API & Maliyet', icon: Cpu },
                            { id: 'logs', label: 'Sistem Logları', icon: Terminal, badge: logs.filter(l=>l.status==='pending').length },
                            { id: 'database', label: 'Veritabanı', icon: Database }
                        ].map(item => (
                            <button 
                                key={item.id}
                                onClick={() => setActiveSection(item.id as any)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeSection === item.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                            >
                                <item.icon size={18} />
                                <span className="flex-1 text-left">{item.label}</span>
                                {item.badge ? <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{item.badge}</span> : null}
                            </button>
                        ))}
                    </nav>

                    <div className="p-4 m-4 bg-slate-800 rounded-xl border border-slate-700">
                        <div className="flex items-center gap-2 mb-2 text-xs text-slate-400 font-bold uppercase">
                            <Activity size={14} className="text-green-500 animate-pulse" /> Sistem Canlı
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                            Memory: 45% <br/>
                            Uptime: 99.9% <br/>
                            Latency: 24ms
                        </div>
                    </div>
                </aside>

                {/* MAIN CONTENT */}
                <main className="flex-1 overflow-y-auto p-8 relative">
                    {/* Background Grid */}
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5 pointer-events-none"></div>

                    {/* OVERVIEW */}
                    {activeSection === 'overview' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                            <h2 className="text-2xl font-bold text-white mb-6">Sistem Özeti</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <MetricCard title="Toplam Kullanıcı" value={users.length} subText={`${users.filter(u=>u.status==='active').length} Aktif Hesap`} icon={Users} color="text-blue-500" />
                                <MetricCard title="Bekleyen Onay" value={users.filter(u=>u.status==='pending').length} subText="İnceleme Gerekiyor" icon={Lock} color="text-orange-500" />
                                <MetricCard title="API Tüketimi" value={apiStats.totalRequests} subText={`~${apiStats.totalCost} USD Tahmini`} icon={Zap} color="text-yellow-400" />
                                <MetricCard title="Sistem Hataları" value={logs.filter(l=>l.type==='error').length} subText="Son 24 Saat" icon={AlertCircle} color="text-red-500" />
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
                                    <h3 className="font-bold text-slate-300 mb-4 flex items-center gap-2"><BarChart2 size={18}/> Kayıt Dağılımı</h3>
                                    <div className="space-y-3">
                                        {[
                                            { label: 'Öğrenciler', count: users.filter(u=>u.role==='student' || u.role==='pro_student').length, color: 'bg-blue-600' },
                                            { label: 'Öğretmenler', count: users.filter(u=>u.role==='teacher').length, color: 'bg-purple-600' },
                                            { label: 'Okullar', count: users.filter(u=>u.role==='school_admin').length, color: 'bg-indigo-600' },
                                            { label: 'Yöneticiler', count: users.filter(u=>u.role==='owner').length, color: 'bg-slate-600' }
                                        ].map((item, i) => (
                                            <div key={i}>
                                                <div className="flex justify-between text-xs text-slate-400 mb-1">
                                                    <span>{item.label}</span>
                                                    <span>{item.count}</span>
                                                </div>
                                                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${(item.count / users.length) * 100}%` }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg flex flex-col">
                                    <h3 className="font-bold text-slate-300 mb-4 flex items-center gap-2"><Terminal size={18}/> Son Aktiviteler</h3>
                                    <div className="flex-1 overflow-y-auto max-h-60 custom-scrollbar pr-2">
                                        {logs.slice(0, 10).map(log => <LogItem key={log.id} log={log} onResolve={resolveLog} />)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* USERS MANAGEMENT */}
                    {activeSection === 'users' && (
                        <div className="space-y-6 animate-in fade-in">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Kullanıcı Yönetimi</h2>
                                    <p className="text-slate-500 text-sm">Tüm hesapları görüntüle, düzenle veya giriş yap.</p>
                                </div>
                                <div className="flex gap-2">
                                    <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg px-3 py-2 outline-none focus:border-indigo-500">
                                        <option value="all">Tüm Roller</option>
                                        <option value="student">Öğrenci</option>
                                        <option value="teacher">Öğretmen</option>
                                        <option value="school_admin">Okul</option>
                                    </select>
                                    <div className="relative">
                                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                        <input type="text" placeholder="Ara..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="bg-slate-800 border border-slate-700 text-slate-300 text-sm rounded-lg pl-9 pr-3 py-2 outline-none focus:border-indigo-500 w-64" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                                <table className="w-full text-left text-sm text-slate-400">
                                    <thead className="bg-slate-800 text-slate-300 font-bold uppercase text-xs">
                                        <tr>
                                            <th className="p-4">Kullanıcı</th>
                                            <th className="p-4">Rol / Paket</th>
                                            <th className="p-4">Durum</th>
                                            <th className="p-4">API Tüketimi</th>
                                            <th className="p-4 text-right">İşlemler</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {filteredUsers.map(user => (
                                            <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white text-xs">
                                                            {user.name.substring(0,2).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-white">{user.name}</div>
                                                            <div className="text-xs">@{user.username}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-white capitalize">{user.role.replace('_', ' ')}</span>
                                                        <span className="text-xs opacity-70">{user.planType || 'Free'}</span>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                        user.status === 'active' ? 'bg-green-500/20 text-green-400' : 
                                                        user.status === 'pending' ? 'bg-orange-500/20 text-orange-400' : 
                                                        'bg-red-500/20 text-red-400'
                                                    }`}>
                                                        {user.status.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="p-4 font-mono text-xs">
                                                    {user.apiUsage ? (
                                                        <div>
                                                            <div className="text-white">{user.apiUsage.requests} İstek</div>
                                                            <div className="opacity-50">{user.apiUsage.totalTokens.toLocaleString()} Token</div>
                                                        </div>
                                                    ) : '-'}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => setEditingUser(user)} className="p-2 bg-slate-800 hover:bg-indigo-600 hover:text-white rounded-lg transition-colors" title="Düzenle"><Edit size={16}/></button>
                                                        {user.role !== 'owner' && (
                                                            <>
                                                                <button onClick={() => handleImpersonate(user.id)} className="p-2 bg-slate-800 hover:bg-green-600 hover:text-white rounded-lg transition-colors" title="Giriş Yap (Impersonate)"><ExternalLink size={16}/></button>
                                                                <button onClick={() => handleDeleteUser(user.id)} className="p-2 bg-slate-800 hover:bg-red-600 hover:text-white rounded-lg transition-colors" title="Sil"><Trash2 size={16}/></button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* API MONITORING */}
                    {activeSection === 'api' && (
                        <div className="space-y-6 animate-in fade-in">
                            <h2 className="text-2xl font-bold text-white">API Kullanım & Maliyet</h2>
                            
                            <div className="grid grid-cols-3 gap-6">
                                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                                    <h3 className="text-slate-400 text-sm font-bold uppercase mb-2">Toplam Token</h3>
                                    <p className="text-3xl font-black text-indigo-400">{apiStats.totalTokens.toLocaleString()}</p>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                                    <h3 className="text-slate-400 text-sm font-bold uppercase mb-2">Toplam İstek</h3>
                                    <p className="text-3xl font-black text-green-400">{apiStats.totalRequests.toLocaleString()}</p>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                                    <h3 className="text-slate-400 text-sm font-bold uppercase mb-2">Tahmini Maliyet</h3>
                                    <p className="text-3xl font-black text-yellow-400">${apiStats.totalCost}</p>
                                </div>
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                                <h3 className="text-white font-bold mb-4">En Çok Kaynak Tüketen Kullanıcılar</h3>
                                <div className="space-y-3">
                                    {users
                                        .filter(u => u.apiUsage && u.apiUsage.totalTokens > 0)
                                        .sort((a,b) => (b.apiUsage?.totalTokens || 0) - (a.apiUsage?.totalTokens || 0))
                                        .slice(0, 5)
                                        .map((u, i) => (
                                            <div key={u.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                                                <div className="flex items-center gap-3">
                                                    <span className={`font-bold text-lg w-6 ${i===0?'text-yellow-500':i===1?'text-slate-300':'text-orange-700'}`}>#{i+1}</span>
                                                    <div className="font-bold text-white">{u.name} <span className="text-xs font-normal opacity-50 ml-2">({u.role})</span></div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-indigo-400 font-mono font-bold">{u.apiUsage?.totalTokens.toLocaleString()} Token</div>
                                                    <div className="text-xs text-slate-500">{u.apiUsage?.requests} İstek</div>
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                        </div>
                    )}

                    {/* LOGS */}
                    {activeSection === 'logs' && (
                        <div className="space-y-4 animate-in fade-in h-full flex flex-col">
                            <h2 className="text-2xl font-bold text-white">Sistem Logları (Terminal)</h2>
                            <div className="flex-1 bg-black border border-slate-800 rounded-xl p-4 overflow-y-auto font-mono text-xs custom-scrollbar">
                                {logs.map(log => <LogItem key={log.id} log={log} onResolve={resolveLog} />)}
                                {logs.length === 0 && <div className="text-slate-600 italic">Log kaydı bulunamadı...</div>}
                            </div>
                        </div>
                    )}

                    {/* DATABASE */}
                    {activeSection === 'database' && (
                        <div className="space-y-4 animate-in fade-in h-full flex flex-col">
                            <div className="flex justify-between items-center">
                                <h2 className="text-2xl font-bold text-white">Veritabanı (Raw JSON)</h2>
                                <button onClick={() => {if(confirm('Veritabanını sıfırlamak istiyor musunuz?')) dbService.resetDatabase();}} className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-red-700">SIFIRLA & YENİLE</button>
                            </div>
                            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-auto custom-scrollbar">
                                <pre className="text-green-400 font-mono text-xs">{dbJson}</pre>
                            </div>
                        </div>
                    )}

                </main>
            </div>
        </Layout>
    );
};

export default OwnerDashboard;
