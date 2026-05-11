import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import frontBg from '../assets/front.jpeg';
import './WelcomePage.css';

export default function WelcomePage() {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => navigate('/login'), 2800);
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="welcome-page" onClick={() => navigate('/login')}>
            {/* Blurred background image */}
            <div
                className="welcome-bg"
                style={{ backgroundImage: `url(${frontBg})` }}
            />
            <div className="welcome-overlay" />

            <div className="welcome-content">
                <div className="welcome-card">
                    <img src={logo} alt="Nethaji Transport Corporation Logo" className="welcome-logo" />
                    <h1 className="welcome-title">Nethaji Transport Corporation</h1>
                    <p className="welcome-tagline">Freight Management System</p>
                    <div className="welcome-loader">
                        <div className="welcome-loader-bar" />
                    </div>
                </div>
            </div>
        </div>
    );
}