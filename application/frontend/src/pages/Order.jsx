import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getMyOrders } from '../services/orderService.js';
import { useNavigate } from 'react-router-dom';
import { toast } from '../services/toastService.js';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(price));

const formatDate = (date) =>
  new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const statusStyles = {
  pending:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30',
  confirmed:
    'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-400/30',
  shipped:
    'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/30',
  delivered:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30',
  cancelled:
    'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const location = useLocation();
  const successMessage = location.state?.successMessage;

  const navigate = useNavigate();

  useEffect(() => {
    if (successMessage) toast.success(successMessage);
  }, [successMessage]);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', {
        replace: true,
        state: {
          message: 'Please log in to view your orders.',
          from: '/orders',
        },
      });
    }
  }, [navigate]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await getMyOrders();
        setOrders(response.orders || []);
      } catch (err) {
        setHasError(true);
        toast.error(err.message || 'Unable to load your orders.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 bg-gray-50 dark:bg-gray-950">
        <div className="h-10 w-10 rounded-full border-4 border-gray-200 dark:border-gray-700 border-t-gray-900 dark:border-t-gray-100 animate-spin" />
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Loading your orders...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 bg-gray-50 dark:bg-gray-950 min-h-screen">
      {/* Page header */}
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
          My Orders
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          Track your purchases and view order details.
        </p>
      </div>

      {/* Empty state */}
      {!hasError && orders.length === 0 && (
        <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="mx-auto h-14 w-14 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-4">
            <svg
              className="h-7 w-7 text-gray-400 dark:text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            No orders yet
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 max-w-sm mx-auto">
            Your completed purchases will appear here once you place an order.
          </p>
        </div>
      )}

      {/* Orders list */}
      <div className="space-y-6">
        {orders.map((order) => (
          <article
            key={order.id}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md dark:hover:shadow-black/40 transition-shadow duration-200 overflow-hidden"
          >
            {/* Order header */}
            <div className="px-5 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-900 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    Order ID
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100 mt-0.5">
                    #{order.id}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    Placed on
                  </p>
                  <p className="font-medium text-gray-800 dark:text-gray-200 mt-0.5 text-sm">
                    {formatDate(order.created_at)}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ring-1 ring-inset ${
                  statusStyles[order.status] ||
                  'bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-600/40'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5" />
                {order.status}
              </span>
            </div>

            {/* Products */}
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {order.items?.map((item, index) => (
                <div
                  key={`${order.id}-${item.product_id}-${index}`}
                  className="p-5 sm:px-6 flex flex-col sm:flex-row gap-4 sm:gap-5"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name || 'Product'}
                      className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2 shrink-0"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-xs text-gray-400 dark:text-gray-500 shrink-0">
                      No image
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base leading-snug">
                      {item.product_name || 'Product no longer available'}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
                      <span>
                        Unit price:{' '}
                        <span className="font-medium text-gray-700 dark:text-gray-200">
                          {formatPrice(item.price)}
                        </span>
                      </span>
                      <span>
                        Qty:{' '}
                        <span className="font-medium text-gray-700 dark:text-gray-200">
                          {item.quantity}
                        </span>
                      </span>
                    </div>

                    <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Subtotal:{' '}
                      <span className="text-gray-700 dark:text-gray-200 font-medium">
                        {formatPrice(item.subtotal)}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order total */}
            <div className="px-5 sm:px-6 py-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/60 flex justify-between items-center">
              <span className="text-sm font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Order Total
              </span>

              <span className="text-xl font-bold text-gray-900 dark:text-gray-50">
                {formatPrice(order.total_amount)}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}