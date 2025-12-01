import axios from "axios";
import { API_URL } from "./config";

const api = axios.create({
  baseURL: API_URL, // e.g. https://my-backend.onrender.com
});

export default api;
