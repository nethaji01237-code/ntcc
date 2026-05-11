import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import './WelcomePage.css';

export default function WelcomePage() {
    const navigate = useNavigate();

    useEffect(() => {
        const timer = setTimeout(() => navigate('/login'), 2500); // reduced wait time for a faster feel
        return () => clearTimeout(timer);
    }, [navigate]);

    return (
        <div className="welcome-page" onClick={() => navigate('/login')}>
            <div className="welcome-content">
                <img src={logo} alt="Nethaji Transport Corporation Logo" className="welcome-logo" />
                
                <div className="welcome-loader">
                    <div className="welcome-loader-bar"></div>
                </div>
            </div>
        </div>
    );
}