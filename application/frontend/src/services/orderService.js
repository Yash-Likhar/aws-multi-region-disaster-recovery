
import { apiRequest } from './api.js';

export const placeOrder = async () => {
  return apiRequest('/orders', {
    method: 'POST',
  });
};

export const getMyOrders = async () => {
  return apiRequest('/orders/my-orders');
};
