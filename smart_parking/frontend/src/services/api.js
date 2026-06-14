// src/services/api.js
// Centralised API helper — all fetch calls go through here

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const getToken = () => localStorage.getItem('token');

const headers = (extra = {}) => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// ──────────── AUTH ────────────

export const loginUser = (nickname, password) =>
  fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ nickname, password }),
  }).then(handleResponse);

export const registerUser = (formData) =>
  fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(formData),
  }).then(handleResponse);

export const getProfile = () =>
  fetch(`${BASE_URL}/auth/me`, { headers: headers() }).then(handleResponse);

// ──────────── PARKING ────────────

export const getSlots = (params = {}) => {
  const q = new URLSearchParams(params).toString();
  return fetch(`${BASE_URL}/parking/slots${q ? `?${q}` : ''}`, {
    headers: headers(),
  }).then(handleResponse);
};

export const bookSlot = (slotId, vehiclePlate, vehicleType = 'car') =>
  fetch(`${BASE_URL}/parking/book`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ slotId, vehiclePlate, vehicleType }),
  }).then(handleResponse);

export const checkOutSlot = (bookingId) =>
  fetch(`${BASE_URL}/parking/checkout/${bookingId}`, {
    method: 'PUT',
    headers: headers(),
  }).then(handleResponse);

export const getMyBookings = () =>
  fetch(`${BASE_URL}/parking/my-bookings`, { headers: headers() }).then(handleResponse);

export const getActiveBooking = () =>
  fetch(`${BASE_URL}/parking/active`, { headers: headers() }).then(handleResponse);

// ──────────── ADMIN ────────────

export const getAdminStats = () =>
  fetch(`${BASE_URL}/admin/stats`, { headers: headers() }).then(handleResponse);

export const getAllUsers = () =>
  fetch(`${BASE_URL}/admin/users`, { headers: headers() }).then(handleResponse);

export const getAllBookings = (status) => {
  const q = status ? `?status=${status}` : '';
  return fetch(`${BASE_URL}/admin/bookings${q}`, { headers: headers() }).then(handleResponse);
};

export const addSlot = (slotData) =>
  fetch(`${BASE_URL}/admin/slots`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(slotData),
  }).then(handleResponse);

export const seedSlots = () =>
  fetch(`${BASE_URL}/admin/seed-slots`, {
    method: 'POST',
    headers: headers(),
  }).then(handleResponse);

  // ──────────── PAYMENT ────────────

export const createPaymentOrder = (bookingId) =>
  fetch(`${BASE_URL}/payment/create-order`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ bookingId }),
  }).then(handleResponse);

export const verifyPayment = (payload) =>
  fetch(`${BASE_URL}/payment/verify`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(payload),
  }).then(handleResponse);

export const getPaymentHistory = () =>
  fetch(`${BASE_URL}/payment/history`, { headers: headers() }).then(handleResponse);

export const getAllPayments = () =>
  fetch(`${BASE_URL}/payment/admin/all`, { headers: headers() }).then(handleResponse);