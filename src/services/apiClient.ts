import axios from "axios";
import { useAuthStore } from "../context/authStore";
// Preserved for future reconnection. The standalone demo never calls these services.
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && token !== "local-demo")
    config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export default apiClient;
