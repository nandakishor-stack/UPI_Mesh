
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
  withCredentials: true,
});

let csrfToken = "";

api.interceptors.request.use((config) => {
  if (csrfToken && ["post", "put", "patch", "delete"].includes(config.method)) {
    config.headers["X-XSRF-TOKEN"] = csrfToken;
  }
  return config;
});

export const getCsrfToken = () =>
  api.get("/auth/csrf").then((response) => {
    csrfToken = response.data.token;
    return response;
  });

const postWithCsrf = async (path, data) => {
  const { data: csrf } = await getCsrfToken();
  return api.post(path, data, {
    headers: {
      "X-XSRF-TOKEN": csrf.token,
    },
  });
};

export const registerUser = (userData) =>
  postWithCsrf("/auth/register", userData);

export const loginUser = (credentials) =>
  postWithCsrf("/auth/login", credentials);

export const getCurrentUser = () =>
  api.get("/auth/me");

export const logoutUser = () =>
  postWithCsrf("/auth/logout");

// Dashboard APIs
export const getAccounts = () =>
  api.get("/accounts");

export const getTransactions = () =>
  api.get("/transactions");

export const getMeshState = () =>
  api.get("/mesh/state");

export const getServerKey = () =>
  api.get("/server-key");

// Mesh simulator APIs
export const sendDemoPayment = (paymentData) =>
  postWithCsrf("/demo/send", paymentData);

export const runGossipRound = () =>
  postWithCsrf("/mesh/gossip");

export const flushBridgePackets = () =>
  postWithCsrf("/mesh/flush");

export const resetMesh = () =>
  postWithCsrf("/mesh/reset");

export default api;
