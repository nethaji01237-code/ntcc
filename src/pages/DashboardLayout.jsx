// Enhanced version with mobile bottom navigation
import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaHome, FaPlusCircle, FaSignOutAlt, FaUser, FaChartBar, FaEdit } from 'react-icons/fa';
import logo from '../assets/logo.jpg';
import './DashboardLayout.css';

export default function DashboardLayout() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login', { replace: true });
        } catch (err) {
            console.error('Logout failed:', err);
        }
    };

    const handleBrandClick = () => {
        navigate('/dashboard/home');
    };

    const getUserInitials = () => {
        if (!user?.email) return 'U';
        return user.email.charAt(0).toUpperCase();
    };

    // Close user menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showUserMenu && !event.target.closest('.user-menu-container')) {
                setShowUserMenu(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [showUserMenu]);

    return (
        <div className="dashboard-layout">
            <header className={`dashboard-header ${scrolled ? 'scrolled' : ''}`}>
                <div className="header-brand" onClick={handleBrandClick}>
                    <img src={logo} alt="Nethaji Transport Corporation Logo" className="header-logo" />
                </div>

                {/* Desktop Navigation */}
                <nav className="header-nav desktop-nav">
                    <NavLink
                        to="/dashboard/home"
                        className={({ isActive }) => `header-nav-item ${isActive ? 'active' : ''}`}
                        end
                    >
                        <FaHome className="header-nav-icon" />
                        <span>Dashboard</span>
                    </NavLink>
                    <NavLink
                        to="/dashboard/add"
                        className={({ isActive }) => `header-nav-item ${isActive ? 'active' : ''}`}
                    >
                        <FaPlusCircle className="header-nav-icon" />
                        <span>New Entry</span>
                    </NavLink>
                </nav>

                {/* User Menu */}
                <div className="user-menu-container">
                    <button
                        className="user-menu-trigger"
                        onClick={() => setShowUserMenu(!showUserMenu)}
                    >
                        <div className="user-avatar">
                            {getUserInitials()}
                        </div>
                        <span className="user-name">
                            {user?.email?.split('@')[0] || 'User'}
                        </span>
                    </button>

                    {showUserMenu && (
                        <div className="user-dropdown">
                            <div className="user-dropdown-header">
                                <div className="user-dropdown-avatar">
                                    {getUserInitials()}
                                </div>
                                <div className="user-dropdown-info">
                                    <p className="user-dropdown-email">{user?.email}</p>
                                </div>
                            </div>
                            <div className="user-dropdown-divider"></div>
                            <button onClick={handleLogout} className="user-dropdown-item logout-item">
                                <FaSignOutAlt />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* Mobile Bottom Navigation */}
            <nav className="mobile-bottom-nav">
                <NavLink
                    to="/dashboard/home"
                    className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
                >
                    <FaHome />
                    <span>Home</span>
                </NavLink>
                <NavLink
                    to="/dashboard/add"
                    className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
                >
                    <FaPlusCircle />
                    <span>Add</span>
                </NavLink>
            </nav>

            <main className="dashboard-content">
                <Outlet />
            </main>
        </div>
    );
}