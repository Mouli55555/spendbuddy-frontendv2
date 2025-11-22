// src/api/axiosInstance.ts
import axios from "axios";

// Backend base URL (your backend runs on localhost:9001)
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:9001/api";

const axiosInstance = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token automatically to outgoing requests (if present)
axiosInstance.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem("jwt_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // ignore
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Simple response interceptor that logs 401s (does NOT auto-redirect)
axiosInstance.interceptors.response.use(
  (resp) => resp,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      // If you want to clear session on 401, do it here.
      // For now we only log so the existing app behaviour is preserved.
      // localStorage.removeItem("jwt_token");
      // localStorage.removeItem("user");
      console.warn("[axiosInstance] 401 response detected");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
