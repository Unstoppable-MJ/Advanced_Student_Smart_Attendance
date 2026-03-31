import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    getStudents,
    markAttendance,
    api
} from '../services/api';
import {
    Check,
    X,
    ArrowLeft,
    Save,
    Loader2,
    Search,
    User,
    Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';

const Attendance = () => {
    const { subjectId } = useParams();
    const navigate = useNavigate();
    const [subject, setSubject] = useState(null);
    const [students, setStudents] = useState([]);
    const [absentStudents, setAbsentStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchData();
    }, [subjectId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            // Fetch subject details
            const subRes = await api.get(`/subjects/${subjectId}/`);
            setSubject(subRes.data);

            // Fetch students
            const stuRes = await getStudents();
            setStudents(stuRes.data);

            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setLoading(false);
        }
    };

    const toggleAttendance = (studentId) => {
        setAbsentStudents(prev =>
            prev.includes(studentId)
                ? prev.filter(id => id !== studentId)
                : [...prev, studentId]
        );
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await markAttendance({
                subject_id: subjectId,
                date: date,
                absent_students: absentStudents
            });
            alert('Attendance marked successfully!');
            navigate('/subjects');
        } catch (err) {
            console.error('Error saving attendance:', err);
            alert('Failed to save attendance.');
        } finally {
            setSaving(false);
        }
    };

    const filteredStudents = students.filter(student =>
        student.user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.roll_number.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
                <p className="text-slate-400">Loading student list...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate('/subjects')}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-all border border-white/10"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-white">Take Attendance</h1>
                        <p className="text-slate-400">{subject?.name} ({subject?.code})</p>
                    </div>
                </div>

                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="glass-input !pl-10 !py-2 !text-sm"
                        />
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-900/20 active:scale-95"
                    >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        <span className="font-semibold">Save Attendance</span>
                    </button>
                </div>
            </div>

            {/* Dashboard / Stats summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card !bg-white/5 border-white/10 p-6 flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center">
                        <User className="w-6 h-6 text-primary-400" />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Total Students</p>
                        <p className="text-2xl font-bold text-white">{students.length}</p>
                    </div>
                </div>
                <div className="glass-card !bg-emerald-500/5 border-emerald-500/10 p-6 flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                        <Check className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Present</p>
                        <p className="text-2xl font-bold text-emerald-400">{students.length - absentStudents.length}</p>
                    </div>
                </div>
                <div className="glass-card !bg-red-500/5 border-red-500/10 p-6 flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
                        <X className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Absent</p>
                        <p className="text-2xl font-bold text-red-400">{absentStudents.length}</p>
                    </div>
                </div>
            </div>

            {/* Students List */}
            <div className="glass-panel border-white/5 rounded-3xl overflow-hidden">
                <div className="p-6 border-b border-white/5 bg-white/5">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Search students by name or roll number..."
                            className="w-full glass-input !pl-12 !bg-white/5 !border-white/10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider bg-white/[0.02]">
                                <th className="px-8 py-5">Roll No</th>
                                <th className="px-8 py-5">Student Name</th>
                                <th className="px-8 py-5 text-center">Status</th>
                                <th className="px-8 py-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-8 py-12 text-center text-slate-500">
                                        No students found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((student) => {
                                    const isAbsent = absentStudents.includes(student.id);
                                    return (
                                        <tr
                                            key={student.id}
                                            className={`transition-colors cursor-pointer ${isAbsent ? 'bg-red-500/5' : 'hover:bg-white/[0.02]'}`}
                                            onClick={() => toggleAttendance(student.id)}
                                        >
                                            <td className="px-8 py-5">
                                                <span className="font-mono text-primary-400 font-bold bg-primary-400/10 px-2 py-1 rounded">
                                                    {student.roll_number}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 font-bold border border-white/10">
                                                        {student.user.first_name[0]}{student.user.last_name[0]}
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-semibold">{student.user.first_name} {student.user.last_name}</p>
                                                        <p className="text-slate-500 text-xs">@{student.user.username}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <div className="flex justify-center">
                                                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest flex items-center space-x-2 ${isAbsent
                                                            ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                                                            : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                                        }`}>
                                                        {isAbsent ? (
                                                            <><X className="w-3 h-3" /> <span>Absent</span></>
                                                        ) : (
                                                            <><Check className="w-3 h-3" /> <span>Present</span></>
                                                        )}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all ${isAbsent
                                                        ? 'border-red-500 bg-red-500'
                                                        : 'border-white/20 bg-emerald-500 border-emerald-500'
                                                    }`}>
                                                    {isAbsent ? <X className="w-4 h-4 text-white" /> : <Check className="w-4 h-4 text-white" />}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Attendance;
