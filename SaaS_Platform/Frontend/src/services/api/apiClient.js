import axios from "axios";
import {
  getAuthToken,
  setAuthToken,
  clearAllTokens,
  getRefreshToken,
} from "./tokenManager";

// Default to relative '/api' so Vite dev server proxy handles backend requests
// without CORS issues. Override with VITE_API_BASE_URL for production/deployments.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor to handle 401 errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const responseStatus = error.response?.status;
    const responseMessage =
      error.response?.data?.message || error.response?.data?.error || "";

    // If the session token is structurally invalid for this app (legacy tokens,
    // missing organizationId/role), force a clean re-login.
    if (
      responseStatus === 400 &&
      typeof responseMessage === "string" &&
      responseMessage.toLowerCase().includes("organization id not found")
    ) {
      clearAllTokens();
      window.location.href = "/login";
      return Promise.reject(error);
    }

    if (responseStatus === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          clearAllTokens();
          window.location.href = "/login";
          return Promise.reject(error);
        }

        const response = await apiClient.post("/auth/refresh", {
          refreshToken,
        });
        const { accessToken } = response.data;
        setAuthToken(accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (err) {
        clearAllTokens();
        window.location.href = "/login";
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
