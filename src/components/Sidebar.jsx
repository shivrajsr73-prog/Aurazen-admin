import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, ShoppingCart, Tag, Users, Star, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { userRole, userDepartment, logout } = useAuth();
  const location = useLocation();

  const allLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, dept: 'Sales' },
    { name: 'Orders', path: '/orders', icon: ShoppingCart, dept: 'Sales' },
    { name: 'Products', path: '/products', icon: ShoppingBag, dept: 'Engineering' },
    { name: 'Coupons', path: '/coupons', icon: Tag, dept: 'Marketing' },
    { name: 'Reviews', path: '/reviews', icon: Star, dept: 'Support' },
    { name: 'Customers', path: '/customers', icon: Users, dept: 'Support' },
  ];

  const isOwner = userRole?.toLowerCase() === 'owner';

  // Filter links by department for employees, owners get all
  const links = allLinks.filter(link => {
    if (isOwner) return true;
    return link.dept === userDepartment;
  });

  // Only owners can manage employees
  if (isOwner) {
    links.push({ name: 'Employees', path: '/employees', icon: ShieldCheck });
  }

  return (
    <div className="w-64 bg-dark-800 border-r border-white/5 h-screen flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-black text-white uppercase tracking-widest">
          AuraX <span className="text-brand-cyan">Admin</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-8">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive 
                  ? 'bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={20} />
              <span className="font-bold">{link.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button 
          onClick={logout}
          className="flex items-center space-x-3 w-full px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-lg transition-all font-bold"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
