import axios from "axios";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  register: (email, password) => api.post("/auth/register", { email, password }),
  login: (email, password) => {
    const form = new FormData();
    form.append("username", email);
    form.append("password", password);
    return api.post("/auth/login", form);
  },
  me: () => api.get("/auth/me"),
};

export const modelAPI = {
  predictForward: (data) => api.post("/model/predict/forward", { ...data, mode: "forward" }),
  predictInverse: (data) => api.post("/model/predict/inverse", { ...data, mode: "inverse" }),
};

export const uploadAPI = {
  uploadFile: (file) => {
    const form = new FormData();
    form.append("file", file);
    return api.post("/upload/", form, { headers: { "Content-Type": "multipart/form-data" } });
  },
  getMyUploads: () => api.get("/upload/my-uploads"),
};

export const feedbackAPI = {
  submit: (data) => api.post("/feedback/", data),
};

export default api;
