import React, { useState } from 'react';
import { Utensils, Lock, Mail, ArrowRight, UserCircle, User, AlertCircle, ArrowLeft } from 'lucide-react';
import { createCustomer, createAdmin, createDriver, checkEmailExists } from '../services/db';
import './Login.css';

const Register = ({ onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role] = useState('customer');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // OTP States
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState(['', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(60);
  const [otpError, setOtpError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (name && email && password) {
      const trimmedName = name.trim();
      const nameParts = trimmedName.split(/\s+/);
      if (nameParts.length < 2) {
        setError('Please enter both your First Name and Last Name (e.g. John Doe).');
        return;
      }

      if (!email.toLowerCase().endsWith('@gmail.com')) {
        setError('Please register using a valid Gmail address (ending with @gmail.com).');
        return;
      }

      // Password Validation (Numbers, Letters, and Special Characters)
      const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&.\-_])[A-Za-z\d@$!%*#?&.\-_]{6,}$/;
      if (!passwordRegex.test(password)) {
        setError('Password must be at least 6 characters and contain numbers, letters, and special characters (e.g. @, #, $, !).');
        return;
      }

      setIsLoading(true);
      try {
        const exists = await checkEmailExists(email);
        if (exists) {
          setIsLoading(false);
          setError('This email is already registered. Please use another one.');
          return;
        }

        // Generate 4-digit OTP
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        setGeneratedOtp(otp);
        console.log(`%c[FoodExpress OTP] Verification Code for ${email}: ${otp}`, "color: #00f6ff; font-weight: bold; font-size: 14px;");
        
        // Start OTP Timer
        setOtpTimer(60);
        setShowOtpModal(true);
        setIsLoading(false);

      } catch (err) {
        setIsLoading(false);
        if (err.message && err.message.toLowerCase().includes("permission")) {
          setError('Database Permission Denied: Please check your Firebase Firestore rules and ensure Test Mode is enabled.');
        } else {
          setError('Failed to process registration: ' + err.message);
        }
        console.error("Registration check error:", err);
      }
    }
  };

  // Start countdown timer for OTP
  React.useEffect(() => {
    let interval = null;
    if (showOtpModal && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    } else if (otpTimer === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [showOtpModal, otpTimer]);

  const verifyOtpCode = async (otpToVerify) => {
    if (otpToVerify.length < 4) {
      setOtpError('Please enter all 4 digits.');
      return;
    }

    if (otpToVerify !== generatedOtp) {
      setOtpError('Incorrect verification code. Please try again.');
      return;
    }

    setIsVerifying(true);
    try {
      await createCustomer({
        name: name,
        email: email,
        password: password,
        display: 'New',
        orders: 0
      });
      
      setIsVerifying(false);
      setShowOtpModal(false);
      alert('Registration successful! Please login.');
      onSwitchToLogin();
    } catch (err) {
      setIsVerifying(false);
      if (err.message && err.message.toLowerCase().includes("permission")) {
        setOtpError('Database Permission Denied: Please check Firebase rules.');
      } else {
        setOtpError('Failed to create account. Please try again.');
      }
      console.error("Account creation error:", err);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...enteredOtp];
    newOtp[index] = value;
    setEnteredOtp(newOtp);
    setOtpError('');

    // Auto-focus next input
    if (value !== '' && index < 3) {
      document.getElementById(`otp-${index + 1}`).focus();
    }

    // Auto-verify if all 4 digits are filled
    const finalOtp = newOtp.join('');
    if (finalOtp.length === 4) {
      verifyOtpCode(finalOtp);
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && enteredOtp[index] === '' && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus();
    }
  };

  const handleVerifyOtp = (e) => {
    if (e) e.preventDefault();
    verifyOtpCode(enteredOtp.join(''));
  };

  const handleResendOtp = () => {
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(otp);
    setEnteredOtp(['', '', '', '']);
    setOtpTimer(60);
    setOtpError('');
    console.log(`%c[FoodExpress OTP] Resent Verification Code for ${email}: ${otp}`, "color: #00f6ff; font-weight: bold; font-size: 14px;");
  };

  return (
    <div className="login-wrapper">
      <div className="login-split card animate-slide-up">
        
        {/* Left Side: Form */}
        <div className="login-form-side">
          <div className="back-nav" style={{marginBottom: '20px'}}>
            <button 
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onSwitchToLogin();
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-gray)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                padding: '0',
                transition: 'color 0.3s'
              }}
              className="hover-primary"
            >
              <ArrowLeft size={18} />
              <span>Back to Login</span>
            </button>
          </div>
          <div className="brand">
            <div className="brand-icon">
              <Utensils size={28} color="white" />
            </div>
            <h2>FoodExpress</h2>
          </div>
          
          <div className="login-header-text">
            <h3>Create an Account</h3>
            <p>Join us to enjoy delicious food delivered to you.</p>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-content">
            
            <div className="input-wrapper">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User className="input-icon" size={18} />
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-wrapper">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail className="input-icon" size={18} />
                <input 
                  type="email" 
                  placeholder="user@example.com" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="input-wrapper">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock className="input-icon" size={18} />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary login-submit-btn" disabled={isLoading}>
              {isLoading ? 'Registering...' : <><span style={{marginRight: '8px'}}>Register</span> <ArrowRight size={18} /></>}
            </button>

            <div className="switch-auth">
              <p>Already have an account? <span className="switch-auth-link" onClick={onSwitchToLogin}>Sign In</span></p>
            </div>
          </form>
        </div>

        {/* Right Side Image */}
        <div className="login-image-side">
          <div className="image-overlay">
            <div className="overlay-content animate-float">
              <h2>Join the community.</h2>
              <p>Experience the best local restaurants delivered directly to your door.</p>
            </div>
          </div>
        </div>

      </div>

      {/* OTP Verification Modal */}
      {showOtpModal && (
        <div className="modal-overlay" style={{zIndex: 999999}}>
          <div className="modal-content card animate-slide-up" style={{maxWidth: '400px', width: '90%', padding: '30px', textAlign: 'center'}}>
            <div style={{display: 'flex', justifyContent: 'center', marginBottom: '20px'}}>
              <div style={{background: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Mail size={30} />
              </div>
            </div>
            
            <h3 style={{fontSize: '22px', fontWeight: '800', marginBottom: '10px', color: 'var(--text-light)'}}>Verify Your Email</h3>
            <p style={{fontSize: '14px', color: 'var(--text-gray)', lineHeight: '1.5', marginBottom: '25px'}}>
              We have sent a 4-digit verification code to <br/>
              <strong style={{color: 'var(--text-light)'}}>{email}</strong>
            </p>

            {otpError && (
              <div className="error-message" style={{marginBottom: '20px', padding: '10px 15px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center', color: '#ef4444', fontSize: '13px'}}>
                <AlertCircle size={16} />
                <span>{otpError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp}>
              <div style={{display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '25px'}}>
                {enteredOtp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '12px',
                      border: '2px solid var(--border-glass)',
                      background: 'var(--border-glass)',
                      color: 'var(--text-light)',
                      fontSize: '24px',
                      fontWeight: '800',
                      textAlign: 'center',
                      outline: 'none',
                      transition: 'all 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#06b6d4'}
                    onBlur={(e) => e.target.style.borderColor = 'var(--border-glass)'}
                    required
                  />
                ))}
              </div>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{width: '100%', padding: '14px', borderRadius: '12px', fontWeight: '700', fontSize: '16px'}}
                disabled={isVerifying}
              >
                {isVerifying ? 'Verifying...' : 'Verify Code'}
              </button>
            </form>

            <div style={{marginTop: '25px', fontSize: '14px', color: 'var(--text-gray)'}}>
              {otpTimer > 0 ? (
                <span>Resend code in <strong style={{color: 'var(--text-light)'}}>{otpTimer}s</strong></span>
              ) : (
                <button 
                  type="button" 
                  onClick={handleResendOtp}
                  style={{background: 'none', border: 'none', color: '#06b6d4', fontWeight: '700', cursor: 'pointer', padding: '0'}}
                >
                  Resend Code
                </button>
              )}
            </div>
            
            <button 
              type="button"
              onClick={() => setShowOtpModal(false)}
              style={{background: 'none', border: 'none', color: 'var(--text-gray)', fontSize: '13px', cursor: 'pointer', marginTop: '15px'}}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Register;
