import apiClient from "./apiClient";
import { getRefreshToken } from "./tokenManager";

// Register a new user
export const register = async (
  email,
  password,
  firstName,
  lastName,
  organizationName,
  role,
  industryType = null,
  country = null,
  referralCode = null,
) => {
  const response = await apiClient.post("/auth/register", {
    email,
    password,
    firstName,
    lastName,
    organizationName,
    role,
    ...(industryType && { industryType }),
    ...(country && { country }),
    ...(referralCode && { referralCode }),
  });
  return response.data;
};

// Login user
export const login = async (email, password) => {
  const response = await apiClient.post("/auth/login", {
    email,
    password,
  });
  return response.data;
};

// Refresh access token
export const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();
  const response = await apiClient.post("/auth/refresh", { refreshToken });
  return response.data;
};
