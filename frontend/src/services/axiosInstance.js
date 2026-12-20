import axios from "axios";

// Switch between "server" and "local" (auto-uses "local" in `npm run dev`, "server" in production build)
const ENV = import.meta.env.VITE_API_ENV || (import.meta.env.DEV ? "local" : "server");

const API_URLS = {
  local: "http://127.0.0.1:8000/api/",
  server: "https://shopeeease.onrender.com/api/",
};

const baseURL = import.meta.env.VITE_API_URL || API_URLS[ENV];

const axiosInstance = axios.create({
  baseURL,
  withCredentials: true, // Send HttpOnly refresh_token cookie
});

let getAccessToken = () => null;
let setAccessToken = () => {};
let onAuthFailure = () => {};

export const configureAxiosAuth = ({ getToken, setToken, onLogout }) => {
  getAccessToken = getToken;
  setAccessToken = setToken;
  onAuthFailure = onLogout;
};

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isRefreshEndpoint = originalRequest?.url?.includes("admin/token/refresh/");
    const isLoginEndpoint = originalRequest?.url?.includes("admin/login/");

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isRefreshEndpoint &&
      !isLoginEndpoint
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(
          `${baseURL}admin/token/refresh/`,
          {},
          { withCredentials: true }
        );
        const newAccess = data.access;
        setAccessToken(newAccess);
        processQueue(null, newAccess);
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        setAccessToken(null);
        onAuthFailure();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
