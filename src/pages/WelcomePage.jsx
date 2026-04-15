import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './WelcomePage.css'; // Import the styles

export default function WelcomePage() {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => navigate('/login'), 3500);
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="welcome-page" onClick={() => navigate('/login')}>
            <div className="welcome-bg"></div>
            <div className="welcome-grid"></div>

            <div className="welcome-content">
                <svg className="welcome-icon" viewBox="0 0 88 88" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="44" cy="80" rx="26" ry="5" fill="rgba(0,0,0,0.07)"/>
                    <rect x="14" y="28" width="60" height="46" rx="4" fill="#fff" stroke="#d1d5db" strokeWidth="1"/>
                    <path d="M14 28 L44 20 L74 28" fill="#e8e4dc" stroke="#d1d5db" strokeWidth="1" strokeLinejoin="round"/>
                    <path d="M44 20 L44 28" stroke="#d1d5db" strokeWidth="1"/>
                    <rect x="36" y="26" width="16" height="18" rx="1" fill="#dbeafe" opacity="0.8"/>
                    <line x1="44" y1="26" x2="44" y2="44" stroke="#93c5fd" strokeWidth="0.75"/>
                    <rect x="40" y="44" width="8" height="30" rx="1" fill="#dbeafe" opacity="0.7"/>
                    <rect x="20" y="50" width="30" height="18" rx="2" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="0.75"/>
                    <rect x="23" y="54" width="20" height="2" rx="1" fill="#cbd5e1"/>
                    <rect x="23" y="59" width="14" height="1.5" rx="0.75" fill="#e2e8f0"/>
                    <rect x="23" y="63" width="17" height="1.5" rx="0.75" fill="#e2e8f0"/>
                    <rect x="55" y="52" width="14" height="12" rx="1" fill="#f1f5f9" stroke="#e2e8f0" strokeWidth="0.5"/>
                    <rect x="57" y="54" width="1.5" height="8" fill="#94a3b8"/>
                    <rect x="60" y="54" width="1" height="8" fill="#94a3b8"/>
                    <rect x="62.5" y="54" width="2" height="8" fill="#94a3b8"/>
                    <rect x="66" y="54" width="1.5" height="8" fill="#94a3b8"/>
                    <circle cx="64" cy="36" r="8" fill="#2563eb"/>
                    <path d="M60 36 L63 39 L68 33" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>

                <div className="welcome-badge">
                    <div className="welcome-badge-dot"></div>
                    <span className="welcome-badge-text">Est. 1998</span>
                </div>
                <h1 className="welcome-title">
                    Nethaji <span className="accent">Transport</span><br />Corporation
                </h1>
                <p className="welcome-subtitle">Reliable · Efficient · Trusted</p>
                <div className="welcome-divider">
                    <div className="welcome-divider-line"></div>
                    <span className="welcome-divider-text">Loading</span>
                    <div className="welcome-divider-line"></div>
                </div>
                <div className="welcome-loader">
                    <div className="welcome-loader-bar"></div>
                </div>
                <p className="welcome-tap">Tap anywhere to continue</p>
            </div>
        </div>
    );
}