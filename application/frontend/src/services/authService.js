
import { apiRequest } from './api.js';

export const registerUser = async (userData) => {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const loginUser = async (credentials) => {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

  localStorage.setItem('token', response.token);
  localStorage.setItem('user', JSON.stringify(response.user));

  window.dispatchEvent(new Event('authChanged'));

  return response;
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  window.dispatchEvent(new Event('authChanged'));
};

export const getUserProfile = async () =>
  apiRequest('/auth/profile');

export const updateUserProfile = async (profileData) => {
  const response = await apiRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });

  localStorage.setItem('user', JSON.stringify(response.user));
  window.dispatchEvent(new Event('authChanged'));

  return response;
};

