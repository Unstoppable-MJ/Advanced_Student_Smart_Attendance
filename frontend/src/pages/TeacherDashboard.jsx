import { useState, useEffect } from 'react';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Users, CheckCircle2, XCircle, AlertCircle, Calendar, Save, Search, Filter, Download } from 'lucide-react';
import { exportToCSV } from '../services/export';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const TeacherDashboard = () => {
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [students, setStudents] = useState([]); // Simplified for demo, should be fetched per subject
    const [absentIds, setAbsentIds] = useState(new Set());
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [subjectsRes, statsRes, studentsRes] = await Promise.all([
                api.get('/subjects/'),
                api.get('/stats/'),
                api.get('/students/')
            ]);
            setSubjects(subjectsRes.data);
            setStats(statsRes.data);
            setStudents(studentsRes.data.map(s => ({
                id: s.id,
                name: `${s.user.first_name} ${s.user.last_name}`,
                roll: s.roll_number
            })));

            if (subjectsRes.data.length > 0) {
                setSelectedSubject(subjectsRes.data[0]);
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleStatus = (id) => {
        const newAbsent = new Set(absentIds);
        if (newAbsent.has(id)) {
            newAbsent.delete(id);
        } else {
            newAbsent.add(id);
        }
        setAbsentIds(newAbsent);
    };

    const handleSave = async () => {
        if (!selectedSubject) return;
        setIsSaving(true);
        try {
            await api.post('/attendance/bulk-mark/', {
                subject_id: selectedSubject.id,
                date: new Date().toISOString().split('T')[0],
                absent_student_ids: Array.from(absentIds)
            });
            alert('Attendance saved successfully!');
            // Update stats or clear selection
            setAbsentIds(new Set());
        } catch (err) {
            alert('Error saving attendance');
        } finally {
            setIsSaving(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.roll.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isLoading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" /></div>;

    const chartData = [
        { name: 'Present', value: students.length - absentIds.size, color: '#10b981' },
        { name: 'Absent', value: absentIds.size, color: '#f43f5e' },
    ];

    return (
        <div className="space-y-8">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card flex items-center space-x-4">
                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-500">
                        <Users className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-slate-400 text-sm">Total Students</p>
                        <h3 className="text-2xl font-bold">{stats?.total_students || students.length}</h3>
                    </div>
                </div>
                <div className="glass-card flex items-center space-x-4">
                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500">
                        <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-slate-400 text-sm">Marked Present</p>
                        <h3 className="text-2xl font-bold">{students.length - absentIds.size}</h3>
                    </div>
                </div>
                <div className="glass-card flex items-center space-x-4">
                    <div className="p-3 bg-rose-500/10 rounded-xl text-rose-500">
                        <XCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-slate-400 text-sm">Marked Absent</p>
                        <h3 className="text-2xl font-bold">{absentIds.size}</h3>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Attendance Portal */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
                        <div className="p-6 border-b border-white/5 bg-white/[0.02] flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center space-x-4">
                                <Calendar className="w-5 h-5 text-primary-400" />
                                <h2 className="text-xl font-bold">Mark Attendance</h2>
                                <span className="px-3 py-1 bg-white/5 rounded-full text-xs text-slate-400 border border-white/5">
                                    {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                </span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <select
                                    className="glass-input !py-1 text-sm bg-slate-900"
                                    onChange={(e) => setSelectedSubject(subjects.find(s => s.id === parseInt(e.target.value)))}
                                >
                                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <button
                                    onClick={() => exportToCSV(students.map(s => ({ ...s, student_name: s.name, subject_name: selectedSubject?.name, date: new Date().toISOString().split('T')[0], status: absentIds.has(s.id) ? 'absent' : 'present' })), 'attendance_report')}
                                    className="glass-panel !py-1.5 !px-4 flex items-center space-x-2 text-sm text-slate-400 hover:text-white"
                                >
                                    <Download className="w-4 h-4" />
                                    <span>Export CSV</span>
                                </button>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="glass-button !py-1.5 !px-4 flex items-center space-x-2 text-sm"
                                >
                                    <Save className="w-4 h-4" />
                                    <span>{isSaving ? 'Saving...' : 'Save All'}</span>
                                </button>
                            </div>
                        </div>

                        <div className="p-6">
                            <div className="relative mb-6">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search student by name or roll number..."
                                    className="w-full glass-input !pl-10 !bg-white/5"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                            <th className="px-4 py-3">Roll No</th>
                                            <th className="px-4 py-3">Student Name</th>
                                            <th className="px-4 py-3 text-right">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filteredStudents.map((student) => (
                                            <motion.tr
                                                key={student.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="group hover:bg-white/[0.02] transition-colors"
                                            >
                                                <td className="px-4 py-4 text-sm font-medium text-slate-300">{student.roll}</td>
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold ring-1 ring-white/10">
                                                            {student.name[0]}
                                                        </div>
                                                        <span className="text-sm font-semibold">{student.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-right">
                                                    <button
                                                        onClick={() => toggleStatus(student.id)}
                                                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${absentIds.has(student.id)
                                                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50'
                                                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                                                            }`}
                                                    >
                                                        {absentIds.has(student.id) ? 'ABSENT' : 'PRESENT'}
                                                    </button>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Analytics Sidebar */}
                <div className="space-y-6">
                    <div className="glass-panel p-6 rounded-3xl h-fit border border-white/5">
                        <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
                            <Filter className="w-4 h-4 text-primary-400" />
                            <span>Today's Summary</span>
                        </h3>
                        <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="space-y-4 mt-6">
                            {chartData.map((item) => (
                                <div key={item.name} className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: item.color }} />
                                        <span className="text-sm text-slate-400">{item.name}</span>
                                    </div>
                                    <span className="font-bold">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass-panel p-6 rounded-3xl bg-primary-600/10 border border-primary-500/20">
                        <div className="flex items-start space-x-3 text-primary-400">
                            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            <p className="text-sm">
                                Default status is <strong>PRESENT</strong>. Only mark students who are actually <strong>ABSENT</strong>. Parent alerts will be sent automatically.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeacherDashboard;
