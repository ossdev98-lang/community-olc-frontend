import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, KeyRound, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../../services/index.js';
import OLCLogo from '../../components/ui/Logo.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import MobileAuthHero from './MobileAuthHero.jsx';
import './LoginPage.css';
import './MobileAuth.css';
import './ForgotPasswordPage.css';

const errorMessage = (err, fallback) => err.response?.data?.message || fallback;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const requestOtp = async (event) => {
    if (event) event.preventDefault();
    setFormError('');
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setStep('otp');
    } catch (err) {
      setFormError(errorMessage(err, 'Could not send a reset code. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (event) => {
    event.preventDefault();
    setFormError('');
    setLoading(true);
    try {
      await authService.verifyOtp(email, otp);
      setStep('password');
    } catch (err) {
      setFormError(errorMessage(err, 'The code is invalid or expired.'));
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    setFormError('');
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(email, otp, password);
      toast.success('Password reset. Please sign in with your new password.');
      navigate('/login');
    } catch (err) {
      setFormError(errorMessage(err, 'Could not reset your password. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const pageTitle = step === 'email'
    ? 'Forgot your password?'
    : step === 'otp'
      ? 'Check your email'
      : 'Choose a new password';
  const pageSubtitle = step === 'email'
    ? 'Enter your account email and we will send a one-time reset code.'
    : step === 'otp'
      ? `Enter the 6-digit code sent to ${email}.`
      : 'Your new password must be at least 6 characters long.';

  return (
    <div className="login-page login-shell">
      <section className="login-desktop-brand login-brand-panel">
        <div className="login-brand-content">
          <OLCLogo size={48} showText textColor="#fff" />
          <div className="login-brand-copy forgot-brand-copy">
            <h1>Get back to your community.</h1>
            <p className="login-brand-description">
              Reset your password securely and continue connecting with verified business partners.
            </p>
          </div>
        </div>
      </section>

      <main className="login-panel">
        <MobileAuthHero description="Securely recover access to your OLC Community account." />
        <section className="login-card">
          <Link className="forgot-back-link" to="/login">
            <ArrowLeft size={16} /> Back to login
          </Link>
          <h2 className="login-title">{pageTitle}</h2>
          <p className="login-subtitle">{pageSubtitle}</p>

          {step === 'email' && (
            <form className="login-form" onSubmit={requestOtp}>
              <Input
                className="login-input-group"
                label="Email address"
                name="email"
                type="email"
                placeholder="Enter your account email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                icon={<Mail size={16} />}
                required
              />
              <Button className="login-submit-button" type="submit" loading={loading} fullWidth icon={<ArrowRight size={16} />}>
                Send reset code
              </Button>
            </form>
          )}

          {step === 'otp' && (
            <form className="login-form" onSubmit={verifyOtp}>
              <Input
                className="login-input-group"
                label="6-digit reset code"
                name="otp"
                type="text"
                placeholder="Enter the code from your email"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                icon={<KeyRound size={16} />}
                required
              />
              <Button className="login-submit-button" type="submit" loading={loading} fullWidth icon={<ArrowRight size={16} />}>
                Verify code
              </Button>
              <button className="forgot-text-button" type="button" onClick={requestOtp} disabled={loading}>
                Resend code
              </button>
            </form>
          )}

          {step === 'password' && (
            <form className="login-form" onSubmit={resetPassword}>
              <Input
                className="login-input-group"
                label="New password"
                name="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                icon={<Lock size={16} />}
                required
              />
              <Input
                className="login-input-group"
                label="Confirm new password"
                name="confirmPassword"
                type="password"
                placeholder="Enter your new password again"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                icon={<Lock size={16} />}
                required
              />
              <Button className="login-submit-button" type="submit" loading={loading} fullWidth icon={<ArrowRight size={16} />}>
                Reset password
              </Button>
            </form>
          )}

          {formError && <p className="login-server-error" role="alert">{formError}</p>}
        </section>
      </main>
    </div>
  );
}
