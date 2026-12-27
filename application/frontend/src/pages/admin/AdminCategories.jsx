
import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { toast } from '../../services/toastService.js';

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const fetchCategories = async () => {
    try {
      const response = await apiRequest('/admin/categories');
      setCategories(response.categories);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(fetchCategories, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiRequest(`/admin/categories/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        toast.success('Category updated successfully.');
      } else {
        await apiRequest('/admin/categories', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        toast.success('Category added successfully.');
      }

      setForm({ name: '', description: '' });
      setEditingId(null);
      await fetchCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      description: category.description || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;

    try {
      await apiRequest(`/admin/categories/${id}`, { method: 'DELETE' });
      toast.success('Category deleted successfully.');
      await fetchCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Category Management</h1>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm mb-8">
        <h2 className="text-xl font-semibold mb-4">
          {editingId ? 'Edit Category' : 'Add Category'}
        </h2>

        <div className="grid gap-4">
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Category name"
            required
            className="border p-3 rounded-lg"
          />

          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
            rows="3"
            className="border p-3 rounded-lg"
          />
        </div>

        <div className="flex gap-3 mt-5">
          <button className="bg-orange-600 text-white px-6 py-2 rounded-lg">
            {editingId ? 'Update Category' : 'Add Category'}
          </button>

          {editingId && (
            <button type="button" onClick={() => {
              setEditingId(null);
              setForm({ name: '', description: '' });
            }} className="bg-gray-200 px-6 py-2 rounded-lg">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="p-4">Category</th>
              <th className="p-4">Description</th>
              <th className="p-4">Products</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b">
                <td className="p-4 font-medium">{category.name}</td>
                <td className="p-4">{category.description || '-'}</td>
                <td className="p-4">{category.product_count}</td>
                <td className="p-4 whitespace-nowrap">
                  <button onClick={() => handleEdit(category)}
                    className="text-blue-600 mr-4">Edit</button>
                  <button onClick={() => handleDelete(category.id)}
                    className="text-red-600">Delete</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td colSpan="4" className="p-6 text-center">No categories found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminCategories;
