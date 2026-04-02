import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    // Skip Authorization header for login and other public auth endpoints
    if (token && !config.url.includes('/auth/login/')) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const getSubjects = () => api.get('/subjects/');
export const getStudents = () => api.get('/students/');
export const markAttendance = (data) => api.post('/attendance/mark/', data);

export { api };
export default api;
