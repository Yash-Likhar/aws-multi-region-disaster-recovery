
import { useContext, useEffect, useState } from 'react';
import { CartContext } from '../../context/CartContext';
import { ThemeContext } from '../../context/ThemeContext';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logoutUser } from '../../services/authService.js';

function Navbar() {
  const { cartItems } = useContext(CartContext);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useContext(ThemeContext);

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  useEffect(() => {
    const updateUser = () => {
      setUser(JSON.parse(localStorage.getItem('user') || 'null'));
      setDropdownOpen(false);
    };

    window.addEventListener('authChanged', updateUser);
    return () => window.removeEventListener('authChanged', updateUser);
  }, []);

  const getInitials = (name = '') =>
    name.trim().split(/\s+/).filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-orange-50 text-orange-700'
        : 'text-[var(--muted)] hover:bg-[var(--surface-soft)] hover:text-orange-600'
    }`;

  const handleLogout = () => {
    logoutUser();
    setDropdownOpen(false);
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--navbar)] backdrop-blur-xl">
      <div className="mx-auto flex h-18 items-center justify-between px-4 sm:px-6 lg:max-w-7xl lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-lg font-black text-white">
            T
          </span>
          <span className="text-xl font-black tracking-tight text-[var(--heading)]">
            Tech<span className="text-orange-600">Store</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="ml-auto mr-2 hidden h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-lg text-[var(--heading)] hover:bg-[var(--surface-soft)] lg:flex"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? '☾' : '☀'}
        </button>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/cart" className={navLinkClass}>
            Cart ({cartCount})
          </NavLink>

          {user ? (
            <>
              <NavLink to="/orders" className={navLinkClass}>
                My Orders
              </NavLink>

              {user.role === 'admin' && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin Panel
                </NavLink>
              )}

              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-orange-600 font-bold text-white ring-4 ring-orange-50 hover:bg-orange-700"
                  aria-label="User menu"
                  aria-expanded={dropdownOpen}
                >
                  {getInitials(user.name)}
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 z-50 mt-3 w-60 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl">
                    <div className="border-b border-[var(--border)] px-3 py-3">
                      <p className="font-semibold text-[var(--heading)]">{user.name}</p>
                      <p className="truncate text-sm text-[var(--muted)]">{user.email}</p>
                    </div>

                    <button
                      onClick={() => navigate('/profile')}
                      className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-[var(--heading)] hover:bg-[var(--surface-soft)]"
                    >
                      View profile
                    </button>
                    <button
                      onClick={() => navigate('/profile/edit')}
                      className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-[var(--heading)] hover:bg-[var(--surface-soft)]"
                    >
                      Edit profile
                    </button>

                    <button
                      onClick={handleLogout}
                      className="w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>Login</NavLink>
              <Link to="/register"
                className="rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700">
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xl text-[var(--heading)] lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-10 items-center justify-between rounded-xl border border-[var(--border)] px-3 text-sm font-semibold text-[var(--heading)]"
            >
              <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
              <span className="text-lg">{theme === 'light' ? '☾' : '☀'}</span>
            </button>
            <NavLink to="/" end className={navLinkClass}>Home</NavLink>
            <NavLink to="/cart" className={navLinkClass}>
              Cart ({cartCount})
            </NavLink>

            {user ? (
              <>
                <NavLink to="/orders" className={navLinkClass}>
                  My Orders
                </NavLink>

                {user.role === 'admin' && (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin Panel
                  </NavLink>
                )}

                <div className="border-t border-[var(--border)] pt-3">
                  <p className="font-semibold text-[var(--heading)]">{user.name}</p>
                  <p className="mb-3 text-sm text-[var(--muted)]">{user.email}</p>

                  <button
                    onClick={() => navigate('/profile')}
                    className="mb-3 block text-sm font-semibold text-[var(--heading)] hover:text-orange-600"
                  >
                    View profile
                  </button>
                  <button
                    onClick={() => navigate('/profile/edit')}
                    className="mb-3 block text-sm font-semibold text-[var(--heading)] hover:text-orange-600"
                  >
                    Edit profile
                  </button>

                  <button onClick={handleLogout}
                    className="text-red-600 hover:text-red-700">
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>Login</NavLink>
                <Link to="/register"
                  className="w-fit rounded-lg bg-orange-600 px-4 py-2 text-white hover:bg-orange-700">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
