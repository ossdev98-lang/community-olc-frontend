import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Laptop, Shield, Users, Zap } from 'lucide-react';
import { useAuthStore } from '../../store/authStore.js';
import { authService } from '../../services/index.js';
import OLCLogo from '../../components/ui/Logo.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import MobileAuthHero from './MobileAuthHero.jsx';
import './LoginPage.css';
import './MobileAuth.css';

const features = [
  { icon: Users, text: 'Connect with 500+ verified computer shops' },
  { icon: Zap, text: 'Post requirements, get responses in minutes' },
  { icon: Shield, text: 'Private B2B conversations, fully secure' },
  { icon: Laptop, text: 'Exclusive to computer hardware businesses' },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email or mobile is required';
    if (!form.password) e.password = 'Password is required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const res = await authService.login(form.email, form.password);
      const { token, refreshToken, user } = res.data;
      localStorage.setItem('olc_token', token);
      localStorage.setItem('olc_refreshToken', refreshToken);
      localStorage.setItem('olc_user', JSON.stringify(user));
      login(user);
      if (user.isAdmin || user.role === 'ADMIN') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      setErrors({ _server: err.response?.data?.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page login-shell">
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="login-desktop-brand login-brand-panel"
      >
        <div className="login-brand-content">
          <OLCLogo size={48} showText textColor="#fff" />
          <div className="login-brand-copy">
            <h1>
              The B2B Community<br />for Computer Shops
            </h1>
            <p className="login-brand-description">
              Connect with verified dealers, post requirements, and discover products — all in one premium platform.
            </p>
            <div className="login-feature-list">
              {features.map((f) => (
                <motion.div
                  key={f.text}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="login-feature-item"
                >
                  <div className="login-feature-icon" aria-hidden="true">
                    <f.icon size={18} color="#fff" />
                  </div>
                  <span>{f.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="login-testimonial">
            <p>
              "Ozone Lapcare Community has transformed how we source laptop parts. We find what we need in minutes instead of hours."
            </p>
            <p>— Rajesh Kumar, Digital Hub Solutions, Delhi</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="login-panel"
      >
        <MobileAuthHero description="A trusted network for computer & laptop businesses." />

        <div className="login-card">
          <h2 className="login-title">
            <span className="desktop-login-title">Welcome back</span>
            <span className="mobile-login-title">Login to Your Account</span>
          </h2>
          <p className="login-subtitle">
            <span className="desktop-login-subtitle">Sign in to your community account</span>
            <span className="mobile-login-subtitle">Access your shop, requirements, inquiries and business network.</span>
          </p>

          <form className="login-form" onSubmit={handleSubmit} aria-label="Sign in">
            <Input
              className="login-input-group"
              label="Email or Mobile Number"
              name="email"
              type="text"
              placeholder="Enter email or mobile number"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              error={errors.email}
              icon={<Mail size={16} />}
              required
            />
            <Input
              className="login-input-group"
              label="Password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              error={errors.password}
              icon={<Lock size={16} />}
              required
            />

            <div className="login-options">
              <label>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} style={{ accentColor: '#176FA9' }} />
                Remember me
              </label>
              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <Button className="login-submit-button" type="submit" loading={loading} fullWidth icon={<ArrowRight size={16} />}>
              <span className="desktop-login-submit">Sign In</span>
              <span className="mobile-login-submit">Login</span>
            </Button>

            {errors._server && (
              <p className="login-server-error" role="alert">{errors._server}</p>
            )}
          </form>

          <div className="login-mobile-divider"><span /><b>OR</b><span /></div>
          <Link to="/register" className="login-mobile-register">Create New Account <ArrowRight size={17} /></Link>

          <p className="login-account-footer">
            New to OLC?{' '}
            <Link to="/register">
              Register your shop
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
