
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import { toast } from '../../services/toastService.js';

function ProductCard({ product }) {
  const { addToCart } = useContext(CartContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    if (!localStorage.getItem('token')) {
      navigate('/login', {
        state: {
          message: 'Please log in to add products to your cart.',
        },
      });
      return;
    }

    try {
      setLoading(true);
      await addToCart(product);
      toast.success('Added to cart successfully.');
    } catch (error) {
      toast.error(error.message || 'Unable to add product to cart.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <article className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--surface-soft)]">
        {product.stock === 0 && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-slate-950 px-3 py-1 text-xs font-bold text-white">
            Out of stock
          </span>
        )}
        <img
          src={product.image_url || product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="p-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">
          {product.category}
        </p>
        <h3 className="mt-2 min-h-14 text-lg font-bold leading-snug text-[var(--heading)]">
          {product.name}
        </h3>
        <div className="mt-4 flex items-end justify-between gap-3">
          <p className="text-xl font-black text-[var(--heading)]">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </p>
          {product.stock > 0 && (
            <span className="text-xs font-semibold text-green-600">In stock</span>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={loading || product.stock === 0}
          className="mt-4 w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Adding...' : product.stock === 0 ? 'Unavailable' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
