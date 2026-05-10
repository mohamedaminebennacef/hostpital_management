import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/';

const api = axios.create({
    baseURL,
});

const refreshClient = axios.create({
    baseURL,
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isUnauthorized = error.response && error.response.status === 401;
        const isAuthEndpoint = originalRequest?.url?.includes('token/');

        if (isUnauthorized && !originalRequest?._retry && !isAuthEndpoint) {
            originalRequest._retry = true;
            const refresh = localStorage.getItem('refresh');

            if (!refresh) {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                return Promise.reject(error);
            }

            try {
                const response = await refreshClient.post('token/refresh/', { refresh });
                const newAccess = response.data.access;
                localStorage.setItem('access', newAccess);
                originalRequest.headers.Authorization = `Bearer ${newAccess}`;
                return api(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                if (window.location.pathname !== '/') {
                    window.location.href = '/';
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export const getAllPages = async (endpoint) => {
    let nextUrl = endpoint;
    const items = [];

    while (nextUrl) {
        const response = await api.get(nextUrl);
        const data = response.data;

        if (Array.isArray(data)) {
            return data;
        }

        if (!data || !Array.isArray(data.results)) {
            return data;
        }

        items.push(...data.results);
        nextUrl = data.next;
    }

    return items;
};

export default api;
