import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaTruck, FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import './LoginPage.css';

export default function LoginPage() {
    const [isSignup, setIsSignup] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { user, login, signup } = useAuth();
    const navigate = useNavigate();

    if (user) {
        return <Navigate to="/dashboard/home" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isSignup) {
                await signup(email, password);
            } else {
                await login(email, password);
            }
            navigate('/dashboard/home', { replace: true });
        } catch (err) {
            const msg = err?.code?.replace('auth/', '').replace(/-/g, ' ') || 'Something went wrong';
            setError(msg.charAt(0).toUpperCase() + msg.slice(1));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg-glow"></div>
            <div className="login-grid"></div>

            <div className="login-card">
                <div className="login-header">
                
                    <h1>NTC</h1>
                    <p className="login-tagline">Nethaji Transport Corporation</p>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    <h2>{isSignup ? 'Create Account' : 'Welcome Back'}</h2>

                    {error && (
                        <div className="login-error">
                            <span>⚠</span> {error}
                        </div>
                    )}

                    <div className="input-group">
                        <FaEnvelope className="input-icon" />
                        <input
                            id="email-input"
                            type="email"
                            placeholder="Email address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className="input-group">
                        <FaLock className="input-icon" />
                        <input
                            id="password-input"
                            type={showPass ? 'text' : 'password'}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete={isSignup ? 'new-password' : 'current-password'}
                        />
                        <button
                            type="button"
                            className="toggle-pass"
                            onClick={() => setShowPass(!showPass)}
                            aria-label="Toggle password visibility"
                        >
                            {showPass ? <FaEyeSlash /> : <FaEye />}
                        </button>
                    </div>

                    <button
                        id="submit-btn"
                        type="submit"
                        className="login-submit"
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="btn-spinner"></span>
                        ) : isSignup ? (
                            'Sign Up'
                        ) : (
                            'Log In'
                        )}
                    </button>
                </form>

                <div className="login-switch">
                    <p>
                        {isSignup ? 'Already have an account?' : "Don't have an account?"}
                        <button
                            id="toggle-mode-btn"
                            type="button"
                            onClick={() => {
                                setIsSignup(!isSignup);
                                setError('');
                            }}
                        >
                            {isSignup ? 'Log In' : 'Sign Up'}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
}