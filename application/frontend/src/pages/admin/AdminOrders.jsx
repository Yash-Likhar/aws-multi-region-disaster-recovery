
import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { toast } from '../../services/toastService.js';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [savingId, setSavingId] = useState(null);

  const fetchOrders = async () => {
    try {
      const response = await apiRequest('/admin/orders');
      setOrders(response.orders || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(fetchOrders, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setSavingId(id);

      await apiRequest(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      toast.success(`Order #${id} updated successfully.`);
      await fetchOrders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const nextStatuses = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Order Management</h1>
      <p className="text-gray-500 mb-8">
        Confirmed orders reduce available inventory. Cancelling a confirmed
        order returns its items to stock.
      </p>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex flex-wrap justify-between gap-4 mb-4">
              <div>
                <h2 className="font-bold text-lg">Order #{order.id}</h2>
                <p className="text-sm text-gray-500">
                  {order.customer_name} · {order.customer_email}
                </p>
                <p className="text-sm text-gray-500">
                  {new Date(order.created_at).toLocaleString('en-IN')}
                </p>
              </div>

              <div className="text-right">
                <p className="font-bold text-xl">
                  ₹{Number(order.total_amount).toLocaleString('en-IN')}
                </p>
                <span className="text-sm capitalize">{order.status}</span>
              </div>
            </div>

            <div className="border-t border-b py-4 space-y-3">
              {(order.items || []).map((item) => (
                <div key={item.id} className="flex justify-between gap-4 text-sm">
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <span>
                    ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-between items-center gap-4 mt-4">
              <span className="text-sm text-gray-500">Update order status</span>

              <select
                defaultValue=""
                disabled={savingId === order.id || !nextStatuses[order.status]?.length}
                onChange={(e) => {
                  if (e.target.value) {
                    updateStatus(order.id, e.target.value);
                    e.target.value = '';
                  }
                }}
                className="border rounded-lg p-2"
              >
                <option value="">
                  {savingId === order.id ? 'Updating...' : 'Select status'}
                </option>
                {(nextStatuses[order.status] || []).map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="bg-white p-8 rounded-xl text-center text-gray-500">
            No orders found.
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;
