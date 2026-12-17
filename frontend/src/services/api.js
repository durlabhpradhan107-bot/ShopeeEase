import axios from "axios";

// Switch between "server" and "local"
const ENV = import.meta.env.VITE_API_ENV || "server";

const API_URLS = {
  local: "http://127.0.0.1:8000/api/",
  server: "https://shopeeease.onrender.com/api/",
};

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || API_URLS[ENV],
});

export const getProducts = () => API.get("products/");
export const addProduct = (data) => API.post("products/", data);
export const updateProduct = (id, data) =>
  API.put(`products/${id}/`, data);
export const deleteProduct = (id) =>
  API.delete(`products/${id}/`);

export default API;
