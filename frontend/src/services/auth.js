import {api} from "./api.js";

export const authApi = {
  login: (email, password) => api.post("/api/auth/login", { email, password }).then((r) => r.data.user),
  me: () => api.get("/api/auth/me").then((r) => r.data.user),
  logout: () => api.post("/api/auth/logout").then((r) => r.data),
};