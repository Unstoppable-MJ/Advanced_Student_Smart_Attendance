import { useState, useEffect } from 'react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Search, Mail, Phone, User, Hash, Loader2, X, Check } from 'lucide-react';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // New Student Form State
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        first_name: '',
        last_name: '',
        roll_number: '',
        parent_name: '',
        parent_email: '',
        parent_phone: '',
    });

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await api.get('/students/');
            setStudents(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddStudent = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const payload = {
                user: {
                    username: formData.username,
                    password: formData.password,
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                },
                roll_number: formData.roll_number,
                parent_name: formData.parent_name,
                parent_email: formData.parent_email,
                parent_phone: formData.parent_phone,
            };
            await api.post('/students/', payload);
            setShowAddModal(false);
            fetchStudents();
            setFormData({
                username: '', password: '', first_name: '', last_name: '',
                roll_number: '', parent_name: '', parent_email: '', parent_phone: ''
            });
        } catch (err) {
            console.error('Error adding student:', err.response?.data);
            const errorData = err.response?.data;
            let errorMessage = 'Error adding student';

            if (errorData) {
                if (typeof errorData === 'object') {
                    // Extract errors from nested user object or profile fields
                    const userErrors = errorData.user ? Object.entries(errorData.user).map(([field, msgs]) => `${field}: ${msgs.join(', ')}`) : [];
                    const profileErrors = Object.entries(errorData)
                        .filter(([key]) => key !== 'user')
                        .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`);

                    errorMessage = [...userErrors, ...profileErrors].join('\n') || JSON.stringify(errorData);
                } else {
                    errorMessage = errorData;
                }
            }
            alert(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.user.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.user.last_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.roll_number.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Student Management</h1>
                    <p className="text-slate-400">Add and manage student & parent records</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="glass-button flex items-center justify-center space-x-2"
                >
                    <UserPlus className="w-5 h-5" />
                    <span>Add New Student</span>
                </button>
            </div>

            <div className="glass-panel rounded-3xl p-6 border border-white/5">
                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search students by name or roll number..."
                        className="w-full glass-input !pl-11 !bg-white/5"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-white/5">
                                <th className="px-4 py-4">Roll No</th>
                                <th className="px-4 py-4">Student Name</th>
                                <th className="px-4 py-4">Parent Details</th>
                                <th className="px-4 py-4">Contact</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredStudents.map((student) => (
                                <tr key={student.id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-4 py-4 text-sm font-bold text-primary-400">{student.roll_number}</td>
                                    <td className="px-4 py-4">
                                        <div className="font-semibold text-white">{student.user.first_name} {student.user.last_name}</div>
                                        <div className="text-xs text-slate-500">@{student.user.username}</div>
                                    </td>
                                    <td className="px-4 py-4 text-sm">
                                        <div className="text-slate-300 font-medium">{student.parent_name || 'N/A'}</div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex flex-col space-y-1">
                                            <div className="flex items-center space-x-2 text-xs text-slate-400">
                                                <Mail className="w-3 h-3" />
                                                <span>{student.parent_email}</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-xs text-slate-400">
                                                <Phone className="w-3 h-3" />
                                                <span>{student.parent_phone || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredStudents.length === 0 && !isLoading && (
                        <div className="text-center py-20 text-slate-500">
                            No student records found.
                        </div>
                    )}
                </div>
            </div>

            {/* Add Student Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowAddModal(false)}
                            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-2xl glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold">Add New Student</h2>
                                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-white/5 rounded-full">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <form onSubmit={handleAddStudent} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">First Name</label>
                                        <input
                                            type="text" required className="w-full glass-input"
                                            value={formData.first_name}
                                            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">Last Name</label>
                                        <input
                                            type="text" required className="w-full glass-input"
                                            value={formData.last_name}
                                            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">System Username</label>
                                        <input
                                            type="text" required className="w-full glass-input"
                                            value={formData.username}
                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">System Password</label>
                                        <input
                                            type="password" required className="w-full glass-input"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">Roll Number</label>
                                        <input
                                            type="text" required className="w-full glass-input"
                                            value={formData.roll_number}
                                            onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">Parent Full Name</label>
                                        <input
                                            type="text" required className="w-full glass-input"
                                            value={formData.parent_name}
                                            onChange={(e) => setFormData({ ...formData, parent_name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">Parent Email</label>
                                        <input
                                            type="email" required className="w-full glass-input"
                                            value={formData.parent_email}
                                            onChange={(e) => setFormData({ ...formData, parent_email: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-400">Parent Mobile No.</label>
                                        <input
                                            type="text" required className="w-full glass-input"
                                            value={formData.parent_phone}
                                            onChange={(e) => setFormData({ ...formData, parent_phone: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full glass-button flex items-center justify-center space-x-2 py-4 mt-4"
                                >
                                    {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                                        <>
                                            <Check className="w-5 h-5" />
                                            <span className="text-lg">Save Student Record</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Students;
