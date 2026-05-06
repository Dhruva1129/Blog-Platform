import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PenLine, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">BlogVerse</Link>
        <div className="navbar-links">
          <Link to="/">Explore</Link>
          {user ? (
            <>
              <Link to="/write" className="btn btn-primary btn-sm">
                <PenLine size={16} /> Write
              </Link>
              <Link to="/my-posts">My Posts</Link>
              <div className="navbar-user">
                <Link to={`/profile/${user.username}`} className="navbar-avatar">
                  {user.displayName?.charAt(0)?.toUpperCase() || user.username.charAt(0).toUpperCase()}
                </Link>
                <button onClick={logout} title="Logout"><LogOut size={18} /></button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
