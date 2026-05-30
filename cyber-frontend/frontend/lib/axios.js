import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: "http://localhost:5000",
  withCredentials: true,            // ✅ sends cookies
  headers: {
    "Content-Type": "application/json"
  }
});
