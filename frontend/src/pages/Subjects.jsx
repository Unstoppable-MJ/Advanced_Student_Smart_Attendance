import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, User as UserIcon, Plus, ArrowRight, Loader2 } from 'lucide-react';
import { getSubjects } from '../services/api';
import { motion } from 'framer-motion';

const Subjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchSubjects();
    }, []);

    const fetchSubjects = async () => {
        try {
            setLoading(true);
            const response = await getSubjects();
            setSubjects(response.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching subjects:', err);
            setError('Failed to load subjects. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-4" />
                <p className="text-slate-400 animate-pulse">Loading subjects...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Subjects Management</h1>
                    <p className="text-slate-400">Manage your courses and track attendance.</p>
                </div>
                <button className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl transition-all shadow-lg shadow-primary-900/20 active:scale-95">
                    <Plus className="w-5 h-5" />
                    <span className="font-semibold">Add Subject</span>
                </button>
            </div>

            {error ? (
                <div className="glass-card border-red-500/20 bg-red-500/5 p-6 text-center">
                    <p className="text-red-400">{error}</p>
                    <button
                        onClick={fetchSubjects}
                        className="mt-4 text-primary-400 hover:text-primary-300 font-medium underline underline-offset-4"
                    >
                        Try Again
                    </button>
                </div>
            ) : subjects.length === 0 ? (
                <div className="glass-card p-12 text-center flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                        <BookOpen className="w-10 h-10 text-slate-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">No subjects available</h3>
                    <p className="text-slate-400 mb-8 max-w-md">You haven't added any subjects yet. Create your first subject to start tracking attendance.</p>
                    <button className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl transition-all border border-white/10">
                        <Plus className="w-5 h-5" />
                        <span className="font-semibold">Create Subject</span>
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {subjects.map((subject, index) => (
                        <motion.div
                            key={subject.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -5 }}
                            className="glass-card group cursor-pointer overflow-hidden p-0"
                            onClick={() => navigate(`/attendance/${subject.id}`)}
                        >
                            <div className="h-2 bg-gradient-to-r from-primary-600 to-primary-400" />
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center">
                                        <BookOpen className="w-6 h-6 text-primary-400" />
                                    </div>
                                    <span className="text-xs font-mono text-slate-500 bg-white/5 px-2 py-1 rounded">
                                        {subject.code}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-400 transition-colors">
                                    {subject.name}
                                </h3>
                                <div className="flex items-center text-slate-400 mb-6">
                                    <UserIcon className="w-4 h-4 mr-2" />
                                    <span className="text-sm">Prof. {subject.teacher_name || 'Assigned Teacher'}</span>
                                </div>
                                <button className="w-full flex items-center justify-center space-x-2 bg-white/5 group-hover:bg-primary-600 text-white py-3 rounded-xl transition-all border border-white/10 group-hover:border-primary-500">
                                    <span className="font-medium">Take Attendance</span>
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Subjects;
