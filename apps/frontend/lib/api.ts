import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = axios.create({
    baseURL: `${API_URL}/api/v1`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor for handling errors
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

// API methods
export const authAPI = {
    register: (data: { email: string; password: string; name: string }) =>
        api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
};

export const userAPI = {
    getProfile: () => api.get('/users/me'),
};

export const apiKeyAPI = {
    getAll: () => api.get('/api-keys'),
    create: (name: string) => api.post('/api-keys', { name }),
    delete: (id: string) => api.delete(`/api-keys/${id}`),
};

export const aiAPI = {
    chat: (data: {
        message: string;
        provider?: string;
        model?: string;
        conversationId?: string;
    }) => api.post('/ai/chat', data),
    getModels: () => api.get('/ai/models'),
};

export const conversationAPI = {
    getAll: () => api.get('/conversations'),
    getById: (id: string) => api.get(`/conversations/${id}`),
};
