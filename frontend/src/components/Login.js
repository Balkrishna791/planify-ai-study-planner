import React, { useState } from "react";
import { BookOpen, User, Mail, Lock, ArrowRight, ShieldCheck, GraduationCap } from "lucide-react";
import "./Login.css";

function Login({ onLogin, initialMode = "login", onBack, resetToken = "", onResetComplete }) {
  const [mode, setMode] = useState(() => {
    if (initialMode === "register") return "register";
    if (initialMode === "reset-password") return "reset-password";
    return "login";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === "register";
  const isResetRequest = mode === "reset-request";
  const isResetPassword = mode === "reset-password";
  const isVerificationRequest = mode === "verification-request";

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async () => {
    setError("");
    setNotice("");
    if (isRegister && !name) return setError("Please enter your name.");
    if (isRegister && !/[a-zA-Z]{2,}/.test(name)) return setError("Name must contain at least 2 letters.");
    if (isRegister && !educationLevel.trim()) return setError("Please enter your Target Goal / Education Level.");
    if (isResetPassword) {
      if (!resetToken) return setError("This password reset link is invalid or incomplete. Request a new one.");
      if (!password || !confirmPassword) return setError("Enter and confirm your new password.");
      if (password !== confirmPassword) return setError("The two passwords do not match.");
    } else if (!email || (!isResetRequest && !isVerificationRequest && !password)) {
      return setError("All fields are required.");
    }

    const emailLower = email.trim().toLowerCase();
    if (!isResetPassword && !/^[a-zA-Z0-9.-]*[a-zA-Z][a-zA-Z0-9.-]*@[\w.-]+\.\w+$/.test(emailLower)) {
      return setError("Valid email required (e.g., user@domain.com)");
    }

    if (isRegister || isResetPassword) {
      const passRegex = /^(?=.*\d)(?=.*[A-Z])(?=.*[a-z])(?=.*[@#$%^&+=!_]).{8,128}$/;
      if (!passRegex.test(password)) {
        return setError("Password: 8-128 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char (@, #, $).");
      }
    }

    const endpoint = isVerificationRequest ? "/email-verification/request" : isResetRequest ? "/password-reset/request" : isResetPassword ? "/password-reset/confirm" : isRegister ? "/register" : "/login";
    const body = (isResetRequest || isVerificationRequest) ? { email: emailLower } : isResetPassword ? { token: resetToken, password } : {
      email: emailLower,
      password,
      name: name.trim(),
      education_level: isRegister ? educationLevel.trim() : ""
    };
    setSubmitting(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (isResetRequest || isVerificationRequest) {
          setNotice(data.message || "If an account uses that email, a password reset link has been sent.");
        } else if (isResetPassword) {
          setMode("login");
          setPassword("");
          setConfirmPassword("");
          setNotice("Password reset successfully. You can now sign in.");
          onResetComplete?.();
        } else if (!isRegister) {
          localStorage.setItem("user", JSON.stringify(data)); /*save reh sakta even refresh ke baad.*/
          onLogin(data);
        } else {
          setNotice(data.verificationEmailSent
            ? "Account created. Check your inbox to verify your email, then sign in."
            : data.emailVerificationRequired
              ? "Account created, but the verification email could not be sent. Return to sign in and use ‘Resend verification email’, or try again later."
              : "Account created. You can sign in now.");
          setMode("login");
          setPassword("");
          setName("");
          setEducationLevel("");
        }
      } else setError(data.error || "Authentication Failed");
    } catch (err) {
      setError("Server Connection Error");
    } finally {
      setSubmitting(false);
    }
  };

  const getPasswordStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[@#$%^&+=!_]/.test(pass)) score += 1;
    return score; // Max 5
  };

  const strength = getPasswordStrength(password);

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-brand-box scale-in">
          <h1 className="login-logo">
            <BookOpen size={48} className="logo-icon" /> Planify
          </h1>
          <p className="login-tag">Modern AI Study Architecture</p>
          <ul className="login-list">
            <li className="stagger-1"><ShieldCheck size={18}/> Smart Adaptive Planning</li>
            <li className="stagger-2"><ShieldCheck size={18}/> Focus Optimization</li>
            <li className="stagger-3"><ShieldCheck size={18}/> Real-time Progress Tracking</li>
          </ul>
        </div>
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
      </div>

      <div className="login-right">
        <div className="login-card fade-in">
          {onBack && <button className="login-link login-back" type="button" onClick={onBack}>← Back to Planify</button>}
          <h2 className="login-title">{isRegister ? "Create Account" : isResetRequest ? "Reset Password" : isVerificationRequest ? "Verify Your Email" : isResetPassword ? "Choose a New Password" : "Access Portal"}</h2>
          
          {error && <div className="login-error slide-up">{error}</div>}
          {notice && <div className="login-notice slide-up">{notice}</div>}

          <div className={`form-wrapper ${isRegister ? "register-mode" : "login-mode"}`}>
            {isRegister && (
              <>
                <div className="input-group slide-up">
                  <User size={18} className="input-icon" />
                  <input 
                    className="login-input" 
                    placeholder="Full Name" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                  />
                </div>
                <div className="input-group slide-up">
                  <GraduationCap size={18} className="input-icon" />
                  <input 
                    className="login-input" 
                    placeholder="Target Goal / Grade (e.g. Class 12, B.Tech, JEE)" 
                    value={educationLevel} 
                    onChange={e => setEducationLevel(e.target.value)} 
                  />
                </div>
              </>
            )}
            
            {!isResetPassword && <div className="input-group stagger-1">
              <Mail size={18} className="input-icon" />
              <input 
                className="login-input" 
                placeholder="Email Address" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
              />
            </div>}
            
            {!isResetRequest && !isVerificationRequest && <div className="input-group stagger-2">
              <Lock size={18} className="input-icon" />
              <input 
                className="login-input" 
                type="password" 
                placeholder={isResetPassword ? "New Password" : "Password"}
                value={password} 
                onChange={e => setPassword(e.target.value)} 
              />
            </div>}

            {isResetPassword && <div className="input-group stagger-3">
              <Lock size={18} className="input-icon" />
              <input
                className="login-input"
                type="password"
                placeholder="Confirm New Password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
            </div>}

            {isRegister && (
              <div className="password-strength-container stagger-3">
                <div className="strength-bar">
                  <div 
                    className={`strength-fill strength-${strength}`} 
                    style={{ width: `${(strength / 5) * 100}%` }}
                  ></div>
                </div>
                <span className="strength-text">
                  {strength < 2 ? "Weak" : strength < 4 ? "Medium" : "Strong"}
                </span>
              </div>
            )}
          </div>
          
          <button className="login-btn hover-scale stagger-4" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Please wait…" : isRegister ? "Create Account" : isResetRequest ? "Send Reset Link" : isVerificationRequest ? "Resend Verification Link" : isResetPassword ? "Reset Password" : "Secure Login"} <ArrowRight size={18} />
          </button>
          
          {mode === "login" && <p className="login-switch stagger-5">New here? <button className="login-link" type="button" onClick={() => switchMode("register")}>Register now</button><button className="login-link login-forgot-link" type="button" onClick={() => switchMode("reset-request")}>Forgot password?</button><button className="login-link login-forgot-link" type="button" onClick={() => switchMode("verification-request")}>Resend verification email</button></p>}
          {mode === "register" && <p className="login-switch stagger-5">Existing member? <button className="login-link" type="button" onClick={() => switchMode("login")}>Login</button></p>}
          {(mode === "reset-request" || mode === "verification-request" || mode === "reset-password") && <p className="login-switch stagger-5"><button className="login-link" type="button" onClick={() => switchMode("login")}>Back to sign in</button></p>}

        </div>
      </div>
    </div>
  );
}

export default Login;
