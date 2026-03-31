import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, User, BookOpen, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

const Layout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: User, label: 'Students', path: '/students' },
        { icon: BookOpen, label: 'Subjects', path: '/subjects' },
    ];

    return (
        <div className="min-h-screen bg-slate-950 flex">
            {/* Sidebar */}
            <aside className="w-64 glass-panel border-r border-white/5 flex flex-col">
                <div className="p-8">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                        SmartAttend
                    </h1>
                </div>

                <nav className="flex-1 px-4 space-y-2">
                    {navItems.map((item) => (
                        <button
                            key={item.label}
                            onClick={() => navigate(item.path)}
                            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all hover:bg-white/5 group text-slate-400 hover:text-white"
                        >
                            <item.icon className="w-5 h-5 group-hover:text-primary-400 transition-colors" />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="p-4 mt-auto">
                    <div className="glass-card mb-4 !p-4 !rounded-xl !bg-white/5">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center font-bold">
                                {user?.username?.[0]?.toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold truncate">{user?.username}</p>
                                <p className="text-xs text-slate-400 capitalize">
                                    {user?.is_superuser ? 'Admin' : (user?.role || 'User')}
                                </p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all hover:bg-red-500/10 text-slate-400 hover:text-red-400"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 h-screen overflow-y-auto bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
                <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-slate-950/50 backdrop-blur-sm sticky top-0 z-10">
                    <div>
                        <h2 className="text-xl font-semibold">Welcome back, {user?.username}!</h2>
                        <p className="text-sm text-slate-400">Let's manage attendance efficiently.</p>
                    </div>
                    <div className="flex items-center space-x-4">
                        <button className="p-2 rounded-full glass-panel hover:bg-white/5 transition-all">
                            <Settings className="w-5 h-5 text-slate-400" />
                        </button>
                    </div>
                </header>

                <div className="p-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Outlet />
                    </motion.div>
                </div>
            </main>
        </div>
    );
};

export default Layout;
