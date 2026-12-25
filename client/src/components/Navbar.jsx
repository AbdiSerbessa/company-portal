import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="flex items-center justify-between bg-slate-900 px-8 py-4 text-white shadow">
      <Link to="/" className="text-lg font-bold tracking-tight text-white">
        Company Portal
      </Link>

      <div className="flex items-center gap-5 text-sm">
        <Link to="/" className="text-slate-200 transition hover:text-white">
          Home
        </Link>

        {user ? (
          <>
            <Link
              to="/dashboard"
              className="text-slate-200 transition hover:text-white"
            >
              Dashboard ({user.role})
            </Link>
            <Link to="/careers" className="text-slate-200 transition hover:text-white">
  Careers
</Link>
<Link to="/contact" className="text-slate-200 transition hover:text-white">
  Contact
</Link>
            <button
              onClick={handleLogout}
              className="cursor-pointer rounded bg-red-600 px-3.5 py-1.5 font-medium text-white transition hover:bg-red-500"
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="rounded bg-blue-600 px-3.5 py-1.5 font-medium text-white transition hover:bg-blue-500"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}