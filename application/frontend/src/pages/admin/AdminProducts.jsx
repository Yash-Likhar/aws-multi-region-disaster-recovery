
import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { toast } from '../../services/toastService.js';

const API_URL = import.meta.env.VITE_API_URL;

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const emptyForm = {
    name: '',
    category_id: '',
    description: '',
    price: '',
    image_url: '',
    stock: '',
  };

  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    try {
      const [productData, categoryData] = await Promise.all([
        apiRequest('/admin/products'),
        apiRequest('/admin/categories'),
      ]);

      setProducts(productData.products);
      setCategories(categoryData.categories);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(fetchData, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPEG, PNG and WebP images are allowed.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5 MB.');
      e.target.value = '';
      return;
    }

    setImageFile(file);

    setImagePreview(URL.createObjectURL(file));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setImageFile(null);
    setImagePreview('');
  };

  const uploadImage = async () => {
    const formData = new FormData();

    formData.append('productName', form.name);
    formData.append('image', imageFile);

    const token = localStorage.getItem('token');

    const response = await fetch(
      `${API_URL}/admin/products/upload-image`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Image upload failed.');
    }

    return data.imageKey;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      let imageKey = form.image_url;

      // Upload image first, if a new image was selected
      if (imageFile) {
        imageKey = await uploadImage();
      }

      const payload = {
        ...form,
        category_id: Number(form.category_id),
        price: Number(form.price),
        stock: Number(form.stock),
        image_url: imageKey,
      };

      if (editingId) {
        await apiRequest(`/admin/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });

        toast.success('Product updated successfully.');
      } else {
        await apiRequest('/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });

        toast.success('Product added successfully.');
      }

      resetForm();
      await fetchData();

    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name,
      category_id: String(product.category_id || ''),
      description: product.description || '',
      price: String(product.price),
      image_url: product.image_key || product.image_url || '',
      stock: String(product.stock),
    });

    setImageFile(null);
    setImagePreview('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await apiRequest(`/admin/products/${id}`, {
        method: 'DELETE',
      });

      toast.success('Product deleted successfully.');
      await fetchData();

    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Product Management</h1>
      <p className="text-gray-500 mb-6">
        Products can be deleted when every linked order is delivered or cancelled.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow-sm mb-8"
      >
        <h2 className="text-xl font-semibold mb-4">
          {editingId ? 'Edit Product' : 'Add New Product'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Product name"
            required
            className="border p-3 rounded-lg"
          />

          <select
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
            required
            className="border p-3 rounded-lg"
          >
            <option value="">Select category</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            placeholder="Price"
            required
            className="border p-3 rounded-lg"
          />

          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            placeholder="Stock quantity"
            required
            className="border p-3 rounded-lg"
          />

          {/* Product image upload */}
          <div className="md:col-span-2">
            <label className="block font-medium mb-2">
              Product Image
            </label>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="border p-3 rounded-lg w-full"
            />

            <p className="text-sm text-gray-500 mt-1">
              JPEG, PNG or WebP. Maximum size: 5 MB.
            </p>

            {imagePreview && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">
                  Image Preview
                </p>

                <img
                  src={imagePreview}
                  alt="Product preview"
                  className="w-40 h-40 object-cover rounded-lg border"
                />
              </div>
            )}

            {!imageFile && editingId && form.image_url && (
              <p className="text-sm text-gray-500 mt-3">
                Current S3 image key: {form.image_url}
              </p>
            )}
          </div>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Product description"
            rows="3"
            className="border p-3 rounded-lg md:col-span-2"
          />
        </div>

        <div className="flex gap-3 mt-5">
          <button
            disabled={loading}
            className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50"
          >
            {loading
              ? 'Saving...'
              : editingId
                ? 'Update Product'
                : 'Add Product'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-200 px-6 py-2 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-900 text-white">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b">
                <td className="p-4">{product.name}</td>

                <td className="p-4">
                  {product.category_name || product.category}
                </td>

                <td className="p-4">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </td>

                <td className="p-4">{product.stock}</td>

                <td className="p-4 whitespace-nowrap">
                  <button
                    onClick={() => handleEdit(product)}
                    className="text-blue-600 mr-4"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(product.id)}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {products.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProducts;
