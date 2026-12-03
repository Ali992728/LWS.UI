import {
  Laptop,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import lwsLogo from '../assets/lws-logo.jpg'
import { STORE_INFO } from '../constants/storeInfo'
import { useAuth } from '../context/useAuth'

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [openPath, setOpenPath] = useState(null)
  const menuOpen = openPath === location.pathname

  const closeMenu = () => setOpenPath(null)

  const handleLogout = () => {
    closeMenu()
    logout()
    navigate('/')
  }

  return (
    <>
      <div className="top-strip">
        <div className="container top-strip-inner">
          <span className="top-strip-item top-strip-address">
            <MapPin size={13} color="#ef3e36" style={{ flexShrink: 0 }} />
            <span>{STORE_INFO.address}</span>
          </span>
          <div className="top-strip-links">
            <a href={`mailto:${STORE_INFO.email}`} className="top-strip-item">
              <Mail size={13} color="#ef3e36" style={{ flexShrink: 0 }} />
              <span>{STORE_INFO.email}</span>
            </a>
            <a
              href={STORE_INFO.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="top-strip-item"
            >
              <MessageCircle size={13} color="#22c55e" style={{ flexShrink: 0 }} />
              <span>WhatsApp: {STORE_INFO.whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      <header className="navbar">
        <div className="container navbar-inner">
          <Link
            to="/"
            className="brand-link"
            aria-label={STORE_INFO.brandTitle}
            onClick={closeMenu}
          >
            <img
              src={lwsLogo}
              alt="LWS Laptop Wholesale Store"
              className="brand-logo-img"
            />
          </Link>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() =>
              setOpenPath((prev) => (prev === location.pathname ? null : location.pathname))
            }
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <nav
            id="main-navigation"
            className={`nav-links ${menuOpen ? 'is-open' : ''}`}
            aria-label="Main navigation"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <Laptop size={16} />
              Catalog
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link admin-pill ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                <LayoutDashboard size={16} />
                Admin Dashboard
              </NavLink>
            )}

            {isAuthenticated ? (
              <>
                <span className="user-badge" title={user?.email}>
                  {isAdmin && <ShieldCheck size={15} color="#ef3e36" style={{ flexShrink: 0 }} />}
                  <span className="user-badge-name">{user?.name?.trim() || user?.email}</span>
                  <span className={`role-chip ${isAdmin ? 'admin' : 'user'}`}>
                    {user?.role}
                  </span>
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm nav-logout-btn"
                  onClick={handleLogout}
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <LogIn size={16} />
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className="btn btn-primary btn-sm nav-register-btn"
                  onClick={closeMenu}
                >
                  <UserPlus size={15} />
                  Register
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>
    </>
  )
}
