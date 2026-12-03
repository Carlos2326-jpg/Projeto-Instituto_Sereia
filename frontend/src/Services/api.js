import axios from "axios";

export const api = axios.create({
  baseURL: import.meta?.env?.VITE_API_URL || "http://localhost:3001",
  headers: {
    "Content-Type": "application/json",
  },
});

// Intercepta as requisições para adicionar o Token JWT
api.interceptors.request.use(
  (config) => {
    const sessao = JSON.parse(sessionStorage.getItem("sessao") || "null");
    if (sessao && sessao.token) {
      config.headers.Authorization = `Bearer ${sessao.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepta as respostas para tratar sessão expirada
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    if (
      error.response &&
      error.response.status === 401 &&
      !url.includes("/login")
    ) {
      sessionStorage.removeItem("sessao");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);