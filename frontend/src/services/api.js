import axios from "axios";
import { getUserToken } from "./firebase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach Firebase ID Tokens dynamically
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await getUserToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn("[WARNING] Failed to fetch Firebase auth token for request interceptor:", e);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
