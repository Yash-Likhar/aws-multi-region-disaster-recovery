
import { useContext, useEffect, useState } from 'react';
import { CartContext } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { placeOrder } from '../services/orderService.js';
import { toast } from '../services/toastService.js';

function Cart() {
  const {
    cartItems,
    cartLoading,
    updateQuantity,
    removeFromCart,
    fetchCart,
  } = useContext(CartContext);

  const [updating, setUpdating] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkingAuth] = useState(
    () => !localStorage.getItem('token')
  );

  const navigate = useNavigate();

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login', {
        replace: true,
        state: {
          message: 'Please log in to view your cart.',
          from: '/cart',
        },
      });
    }
  }, [navigate]);

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const formatPrice = (price) =>
    Number(price).toLocaleString('en-IN');

  const handleAction = async (action) => {
    try {
      setUpdating(true);
      await action();
      toast.success('Cart updated successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleCheckout = async () => {
    try {
      setCheckoutLoading(true);

      const response = await placeOrder();
      await fetchCart();

      navigate('/orders', {
        state: {
          successMessage: `Order #${response.orderId} placed successfully!`,
        },
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (checkingAuth || cartLoading) {
    return (
      <div className="py-20 text-center text-gray-600">
        Loading your cart...
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="mb-4 text-3xl font-bold">
          Your Cart is Empty
        </h1>

        <p className="mb-6 text-gray-500">
          Looks like you haven't added anything yet.
        </p>

        <Link
          to="/"
          className="rounded-lg bg-orange-600 px-6 py-3 text-white hover:bg-orange-700"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

      <div className="grid gap-8 md:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 md:col-span-2">
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-5 rounded-xl bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              {/* Product Details */}
              <div className="flex items-center gap-4">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="h-20 w-20 rounded-lg object-cover"
                />

                <div>
                  <h2 className="font-semibold text-slate-900">
                    {item.name}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    ₹{formatPrice(item.price)} each
                  </p>

                  <p className="mt-2 font-semibold text-orange-600">
                    Subtotal: ₹
                    {formatPrice(
                      Number(item.price) * item.quantity
                    )}
                  </p>
                </div>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-3">
                <button
                  disabled={updating || item.quantity <= 1}
                  onClick={() =>
                    handleAction(() =>
                      updateQuantity(item.id, item.quantity - 1)
                    )
                  }
                  className="rounded-lg bg-gray-200 px-3 py-1.5 hover:bg-gray-300 disabled:opacity-50"
                >
                  -
                </button>

                <span className="min-w-5 text-center font-semibold">
                  {item.quantity}
                </span>

                <button
                  disabled={updating}
                  onClick={() =>
                    handleAction(() =>
                      updateQuantity(item.id, item.quantity + 1)
                    )
                  }
                  className="rounded-lg bg-gray-200 px-3 py-1.5 hover:bg-gray-300 disabled:opacity-50"
                >
                  +
                </button>

                <button
                  disabled={updating}
                  onClick={() =>
                    handleAction(() => removeFromCart(item.id))
                  }
                  className="ml-2 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="h-fit rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            Order Summary
          </h2>

          <div className="mb-4 flex justify-between text-gray-600">
            <span>Total Items</span>
            <span>
              {cartItems.reduce(
                (sum, item) => sum + item.quantity,
                0
              )}
            </span>
          </div>

          <div className="mb-5 flex justify-between border-t pt-4">
            <span className="font-semibold">Total Amount</span>

            <span className="text-xl font-bold text-orange-600">
              ₹{formatPrice(total)}
            </span>
          </div>

          <button
            disabled={updating || checkoutLoading}
            onClick={handleCheckout}
            className="w-full rounded-lg bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            {checkoutLoading
              ? 'Placing Order...'
              : 'Proceed to Checkout'}
          </button>

          <Link
            to="/"
            className="mt-4 block text-center text-sm text-gray-500 hover:text-orange-600"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Cart;
