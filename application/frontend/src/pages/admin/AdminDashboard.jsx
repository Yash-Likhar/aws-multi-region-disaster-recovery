
import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { toast } from '../../services/toastService.js';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiRequest('/admin/dashboard');
        setStats(response.stats);
      } catch (err) {
        setLoadFailed(true);
        toast.error(err.message || 'Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [retry]);

  const cards = [
    { title: 'Total Products', value: stats?.totalProducts },
    { title: 'Categories', value: stats?.totalCategories },
    { title: 'Total Orders', value: stats?.totalOrders },
    { title: 'Customers', value: stats?.totalCustomers },
    {
      title: 'Total Revenue',
      value: `₹${Number(stats?.totalRevenue || 0).toLocaleString('en-IN')}`,
    },
    { title: 'Pending Orders', value: stats?.pendingOrders },
  ];

  if (loading) return <p>Loading dashboard...</p>;
  if (loadFailed) {
    return (
      <button
        type="button"
        onClick={() => {
          setLoading(true);
          setLoadFailed(false);
          setRetry((current) => current + 1);
        }}
        className="rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
      >
        Retry dashboard
      </button>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-slate-900">
        Dashboard
      </h1>
      <p className="text-gray-500 mt-2 mb-8">
        Welcome to the TechStore administration panel.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
          >
            <p className="text-gray-500">{card.title}</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-3">
              {card.value}
            </h2>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
