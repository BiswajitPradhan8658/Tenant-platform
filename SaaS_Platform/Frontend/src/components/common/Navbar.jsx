import "./Navbar.css";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/hooks";
import { useAppDispatch } from "../../store/hooks";
import { clearUser } from "../../store/authSlice";

export const Navbar = () => {
  const auth = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(clearUser());
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          MSP - MultiTenant SaaS Platform
        </Link>

        <div className="navbar-content">
          {auth.isAuthenticated ? (
            <div className="navbar-user">
              <span className="navbar-user-email">{auth.user?.email}</span>
              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </div>
          ) : (
            <div className="navbar-links">
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="nav-link">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
