import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser, API_BASE_URL } from "../utils/api";

export default function Register() {
    //form state for staring input data
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        birthdate: "",
        institution: "",
        about: "",
    });
    //ui state management
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [registered, setRegistered] = useState(false);

    //navigation hook for programmatic routing
    const navigate = useNavigate();
    
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }
        if (formData.password.length < 8) {
            setError("Password must be at least 8 characters long");
            return;
        }
        
        setLoading(true);
        try {
            // Format the birthdate before sending to ensure it's a valid ISO date string
            const formattedBirthdate = new Date(formData.birthdate).toISOString();
            
            await registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                birthdate: formattedBirthdate,
                institution: formData.institution || "",
                about: formData.about || ""
            });
            
            // Show verification instructions instead of redirecting
            setRegistered(true);
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };
    
    // If registration is complete, show verification instructions
    if (registered) {
        return (
            <div className="auth-container">
                <div className="auth-box">
                    <h2>Registration Successful!</h2>
                    <div className="verification-message">
                        <p>We've sent a verification email to <strong>{formData.email}</strong>.</p>
                        <p>Please check your inbox and click the verification link to complete your registration.</p>
                        <p>The verification link will expire in 15 minutes.</p>
                        
                        <div className="verification-actions">
                            <button 
                                className="auth-button-page"
                                onClick={() => navigate('/login')}
                            >
                                Go to Login
                            </button>
                            
                            <button 
                                className="auth-button-page secondary"
                                onClick={async () => {
                                    try {
                                        setLoading(true);
                                        await fetch(`${API_BASE_URL}/auth/resend-verification`, {
                                            method: 'POST',
                                            headers: {
                                                'Content-Type': 'application/json',
                                            },
                                            body: JSON.stringify({ email: formData.email }),
                                        });
                                        alert('Verification email resent. Please check your inbox.');
                                    } catch (error) {
                                        alert('Failed to resend verification email. Please try again.', error);
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                disabled={loading}
                            >
                                {loading ? 'Sending...' : 'Resend Verification Email'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h2>Create an Account</h2>
                <p className="auth-subtitle">Join our AI literacy community</p>
                
                {error && <div className="auth-error">{error}</div>}
                
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input 
                            type="text" 
                            id="name" 
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input 
                            type="email" 
                            id="email" 
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input 
                            type="password" 
                            id="password" 
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create a password (min. 8 characters)"
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <input 
                            type="password" 
                            id="confirmPassword" 
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            placeholder="Confirm your password"
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="birthdate">Birthdate</label>
                        <input 
                            type="date" 
                            id="birthdate" 
                            name="birthdate"
                            value={formData.birthdate}
                            onChange={handleChange}
                            required 
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="institution">Institution (Optional)</label>
                        <input 
                            type="text" 
                            id="institution" 
                            name="institution"
                            value={formData.institution}
                            onChange={handleChange}
                            placeholder="Your school or organization"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="about">About You (Optional)</label>
                        <textarea 
                            id="about" 
                            name="about"
                            value={formData.about}
                            onChange={handleChange}
                            placeholder="Tell us why you're interested in this application"
                            rows="3"
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="auth-button-page"
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>

                    <p className="auth-link">
                        Already have an account? <Link to="/login">Log in</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}


