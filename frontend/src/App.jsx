import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Layout from './components/Layout';
import Students from './pages/Students';
import Subjects from './pages/Subjects';
import Attendance from './pages/Attendance';

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();

    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role && !user.is_superuser) return <Navigate to="/" />;

    return children;
};

function AppRoutes() {
    const { user } = useAuth();

    return (
        <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />

            <Route path="/" element={
                <ProtectedRoute>
                    <Layout />
                </ProtectedRoute>
            }>
                <Route index element={
                    (user?.role === 'teacher' || user?.is_superuser) ? <TeacherDashboard /> : <StudentDashboard />
                } />
                <Route path="students" element={<Students />} />
                <Route path="subjects" element={
                    <ProtectedRoute role="teacher">
                        <Subjects />
                    </ProtectedRoute>
                } />
                <Route path="attendance/:subjectId" element={
                    <ProtectedRoute role="teacher">
                        <Attendance />
                    </ProtectedRoute>
                } />
                {/* Additional routes will go here */}
            </Route>
        </Routes>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    );
}

export default App;
