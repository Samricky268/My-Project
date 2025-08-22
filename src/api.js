// src/api.js
import axios from "axios";
import API_BASE_URL from "./config";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    // For JSON requests; multipart/form-data is set per-call when needed
    "Accept": "application/json",
  },
  timeout: 30000,
});

export default api;
