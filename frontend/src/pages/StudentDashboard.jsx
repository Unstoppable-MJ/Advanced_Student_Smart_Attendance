import { useState, useEffect } from 'react';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Calendar, BookOpen, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts';

const StudentDashboard = () => {
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [statsRes, historyRes] = await Promise.all([
                api.get('/stats/'),
                api.get('/attendance/')
            ]);
            setStats(statsRes.data);
            setHistory(historyRes.data);
        } catch (err) {
            console.error(err);
            // Mock stats for demo if backend fails or is empty
            setStats({
                attendance_percentage: 85,
                total_days: 20,
                present_days: 17,
                absent_days: 3,
                subject_wise: [
                    { subject__name: 'Mathematics', present: 10, total: 12 },
                    { subject__name: 'Physics', present: 8, total: 10 },
                    { subject__name: 'History', present: 15, total: 15 },
                ]
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

    const subjectData = stats?.subject_wise?.map(s => ({
        name: s.subject__name,
        percent: Math.round((s.present / s.total) * 100)
    })) || [];

    return (
        <div className="space-y-8">
            {/* Percentage Hero Card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="lg:col-span-2 glass-panel p-8 rounded-3xl relative overflow-hidden group"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
                        <TrendingUp size={120} className="text-primary-400" />
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-slate-400 font-medium mb-2">Overall Attendance</h2>
                        <div className="flex items-baseline space-x-2">
                            <span className="text-6xl font-black text-white">{stats?.attendance_percentage || 0}%</span>
                            <span className="text-emerald-400 text-sm font-bold flex items-center">
                                <TrendingUp className="w-4 h-4 mr-1" />
                                +2.4%
                            </span>
                        </div>
                        <div className="mt-8 grid grid-cols-3 gap-4">
                            <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                <p className="text-xs text-slate-500 mb-1">Total Classes</p>
                                <p className="text-xl font-bold">{stats?.total_days}</p>
                            </div>
                            <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                <p className="text-xs text-slate-500 mb-1">Present</p>
                                <p className="text-xl font-bold text-emerald-400">{stats?.present_days}</p>
                            </div>
                            <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                                <p className="text-xs text-slate-500 mb-1">Absent</p>
                                <p className="text-xl font-bold text-rose-400">{stats?.absent_days}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="glass-panel p-8 rounded-3xl flex flex-col justify-center border-l-4 border-primary-500"
                >
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-primary-500/10 rounded-lg text-primary-400">
                            <Clock className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold">Summary</h3>
                    </div>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Your attendance is currently <strong>{stats?.attendance_percentage < 75 ? 'BELOW' : 'ABOVE'}</strong> the required threshold of 75%.
                        {stats?.attendance_percentage < 75
                            ? ' Please attend more classes to avoid eligibility issues.'
                            : ' You are doing great! Keep it up.'}
                    </p>
                    {stats?.attendance_percentage < 75 && (
                        <div className="mt-4 flex items-center space-x-2 text-rose-400 text-xs font-bold bg-rose-500/10 p-2 rounded-lg">
                            <AlertCircle size={14} />
                            <span>Warning: Low Attendance</span>
                        </div>
                    )}
                </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Subject-wise Stats */}
                <div className="glass-panel p-8 rounded-3xl">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-bold flex items-center space-x-2">
                            <BookOpen className="w-5 h-5 text-primary-400" />
                            <span>Subject-wise Breakdown</span>
                        </h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={subjectData}>
                                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }}
                                />
                                <Bar dataKey="percent" radius={[6, 6, 0, 0]}>
                                    {subjectData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.percent < 75 ? '#f43f5e' : '#0ea5e9'}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="glass-panel p-8 rounded-3xl">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-bold flex items-center space-x-2">
                            <Calendar className="w-5 h-5 text-primary-400" />
                            <span>Recent Records</span>
                        </h3>
                        <button className="text-xs text-primary-400 font-bold hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                        {history.length > 0 ? history.slice(0, 5).map((record) => (
                            <div key={record.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/[0.08] transition-all">
                                <div className="flex items-center space-x-4">
                                    <div className={`p-2 rounded-lg ${record.status === 'present' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                                        <Calendar className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold">{record.subject_name}</h4>
                                        <p className="text-xs text-slate-500">{record.date}</p>
                                    </div>
                                </div>
                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${record.status === 'present' ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'
                                    }`}>
                                    {record.status.toUpperCase()}
                                </span>
                            </div>
                        )) : (
                            <div className="text-center py-10">
                                <p className="text-slate-500">No attendance records found yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
