import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { API_BASE_URL } from "../utils/api";

export default function VerifyEmail() {
    const [verifying, setVerifying] = useState(true);
    const [status, setStatus] = useState({ success: false, message: 'Verifying your email...' });
    const navigate = useNavigate();
    const location = useLocation();
    //ref to track if verification has been attempted
    const verificationAttempted = useRef(false);

    useEffect(() => {
        //only run verification if it hasnt been attempted yet
        if (verificationAttempted.current) return;
        
        const verifyEmail = async () => {
            //mark verification as attempted at the start
            verificationAttempted.current = true;
            
            const queryParams = new URLSearchParams(location.search);
            const token = queryParams.get('token');

            if (!token) {
                setStatus({ 
                    success: false, 
                    message: 'No verification token provided.' 
                });
                setVerifying(false);
                return;
            }
            
            try {
                const response = await fetch(`${API_BASE_URL}/auth/verify/${token}`, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });
                
                console.log('Response status:', response.status);
                
                // parse as text first to see what we're getting
                const rawText = await response.text();
                console.log('Raw response:', rawText);
                
                //if theres text, try to parse it as JSON
                let data;
                try {
                    data = JSON.parse(rawText);
                } catch (parseError) {
                    console.error('JSON parse error:', parseError);
                    throw new Error(`Server returned invalid JSON: ${rawText.substring(0, 100)}...`);
                }

                if (response.ok) {
                    setStatus({
                        success: true,
                        message: data.message || 'Email verified successfully. You can now log in.'
                    });
                } else {
                    setStatus({
                        success: false,
                        message: data.error || 'Verification failed. Please try again.'
                    });
                }
            } catch (error) {
                console.error('Verification error:', error);
                setStatus({
                    success: false,
                    message: `An error occurred: ${error.message}`
                });
            } finally {
                setVerifying(false);
            }
        };
        
        verifyEmail();
    }, [location, navigate]);
    
    return (
        <div className="auth-container">
            <div className="auth-box">
                <h2>Email Verification</h2>
                
                <div className={`verification-result ${status.success ? 'success' : 'error'}`}>
                    {verifying ? (
                        <div className="loading-spinner"></div>
                    ) : (
                        <>
                            <div className="verification-icon">
                                {status.success ? '✓' : '✗'}
                            </div>
                            <p>{status.message}</p>
                            
                            <div className="verification-actions">
                                <button
                                    className="auth-button-page"
                                    onClick={() => navigate('/login')}
                                >
                                    {status.success ? 'Go to Login' : 'Back to Login'}
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}