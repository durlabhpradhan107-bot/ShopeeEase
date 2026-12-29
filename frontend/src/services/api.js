import axiosInstance from "./axiosInstance";

// Products
export const getProducts = () => axiosInstance.get("products/");
export const addProduct = (data) => axiosInstance.post("products/", data);
export const updateProduct = (id, data) =>
  axiosInstance.put(`products/${id}/`, data);
export const deleteProduct = (id) =>
  axiosInstance.delete(`products/${id}/`);

// Admin Dashboard Analytics
export const getAdminDashboardStats = () =>
  axiosInstance.get("admin/dashboard-stats/");

// Orders
export const getOrders = () => axiosInstance.get("orders/");
export const updateOrder = (id, data) =>
  axiosInstance.patch(`orders/${id}/`, data);

// Customers
export const getCustomers = () => axiosInstance.get("admin/customers/");
export const toggleCustomerActive = (id) =>
  axiosInstance.post(`admin/customers/${id}/toggle-active/`);
export const getCustomerOrders = (id) =>
  axiosInstance.get(`admin/customers/${id}/orders/`);

// Reviews
export const getReviews = () => axiosInstance.get("admin/reviews/");
export const updateReview = (id, data) =>
  axiosInstance.patch(`admin/reviews/${id}/`, data);
export const deleteReview = (id) =>
  axiosInstance.delete(`admin/reviews/${id}/`);

// Coupons
export const getCoupons = () => axiosInstance.get("admin/coupons/");
export const addCoupon = (data) => axiosInstance.post("admin/coupons/", data);
export const updateCoupon = (id, data) =>
  axiosInstance.patch(`admin/coupons/${id}/`, data);
export const deleteCoupon = (id) =>
  axiosInstance.delete(`admin/coupons/${id}/`);

export default axiosInstance;
