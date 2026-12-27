
import { apiRequest } from './api.js';

export const getProducts = async () => {
  const response = await apiRequest('/products');
  return response.products || response.data || response;
};

export const getProductById = async (id) => {
  return apiRequest(`/products/${id}`);
};

export const getCategories = async () => {
  const response = await apiRequest('/products/categories');
  return response.categories || response.data || response;
}
