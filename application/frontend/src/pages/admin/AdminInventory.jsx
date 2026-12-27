
import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { toast } from '../../services/toastService.js';

function AdminInventory() {
  const [products, setProducts] = useState([]);
  const [savingId, setSavingId] = useState(null);

  
const fetchInventory = async () => {
  try {
    const response = await apiRequest('/admin/inventory');

    console.log('Inventory API response:', response);

    setProducts(response.inventory || response.products || []);
  } catch (err) {
    toast.error(err.message);
  }
};

  useEffect(() => {
    const timeoutId = window.setTimeout(fetchInventory, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const updateStock = async (id, stock) => {
    if (stock === '' || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
      toast.error('Enter a valid non-negative stock quantity.');
      return;
    }

    try {
      setSavingId(id);

      await apiRequest(`/admin/inventory/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ stock: Number(stock) }),
      });

      toast.success('Inventory updated successfully.');
      await fetchInventory();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const statusStyle = {
    in_stock: 'bg-green-100 text-green-700',
    low_stock: 'bg-yellow-100 text-yellow-700',
    out_of_stock: 'bg-red-100 text-red-700',
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Inventory Management</h1>
      <p className="text-gray-500 mb-8">
        Monitor available stock. Pending orders do not reduce stock; it is
        deducted when an order is confirmed.
      </p>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Current Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4">Update Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b">
                <td className="p-4 font-medium">{product.name}</td>
                <td className="p-4">{product.category}</td>
                <td className="p-4">{product.stock}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm ${statusStyle[product.stock_status]}`}>
                    {product.stock_status.replaceAll('_', ' ')}
                  </span>
                </td>
                <td className="p-4">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    defaultValue={product.stock}
                    id={`stock-${product.id}`}
                    className="border rounded-lg p-2 w-24 mr-2"
                  />
                  <button
                    disabled={savingId === product.id}
                    onClick={() => updateStock(
                      product.id,
                      document.getElementById(`stock-${product.id}`).value
                    )}
                    className="bg-orange-600 text-white px-3 py-2 rounded-lg disabled:opacity-50"
                  >
                    {savingId === product.id ? 'Saving...' : 'Save'}
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center">No products found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminInventory;
