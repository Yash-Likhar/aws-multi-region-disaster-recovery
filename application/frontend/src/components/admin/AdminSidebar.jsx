
import { NavLink } from 'react-router-dom';

const links = [
  { name: 'Dashboard', path: '/admin' },
  { name: 'Products', path: '/admin/products' },
  { name: 'Categories', path: '/admin/categories' },
  { name: 'Inventory', path: '/admin/inventory' },
  { name: 'Orders', path: '/admin/orders' },
];

function AdminSidebar() {
  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">
      <h2 className="text-2xl font-bold text-orange-500 mb-8">
        TechStore Admin
      </h2>

      <nav className="space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === '/admin'}
            className={({ isActive }) =>
              `block px-4 py-3 rounded-lg transition ${
                isActive
                  ? 'bg-orange-600 text-white'
                  : 'text-gray-300 hover:bg-slate-800'
              }`
            }
          >
            {link.name}
          </NavLink>
        ))}
      </nav>

      <NavLink
        to="/"
        className="block mt-10 px-4 py-3 text-gray-400 hover:text-white"
      >
        ← Back to Store
      </NavLink>
    </aside>
  );
}

export default AdminSidebar;
