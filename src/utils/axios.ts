// src/utils/axios.ts
import axios from "axios";
import { getStoredToken } from "./storage";

const api = axios.create({
  baseURL: "http://localhost:8000", // backend base url
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    // If your backend expects "Authorization: Bearer <token>"
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
