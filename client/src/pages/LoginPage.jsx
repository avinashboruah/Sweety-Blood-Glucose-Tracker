import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthFormCard from '../components/AuthFormCard';
import { useAuth } from '../context/authContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const notice = location.state?.notice || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormCard
      title="Welcome back"
      subtitle="Sign in to view your daily readings and reports."
      notice={notice}
      error={error}
      onSubmit={handleSubmit}
      submitting={submitting}
      submitLabel="Log in"
      footerText="New to Sweety?"
      footerLinkText="Create an account"
      footerTo="/register"
    >
      <label className="block space-y-1.5">
        <span className="block text-sm font-medium text-[#3b352e]">Email</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="paper-input"
        />
      </label>

      <label className="block space-y-1.5">
        <span className="block text-sm font-medium text-[#3b352e]">Password</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="paper-input"
        />
      </label>
    </AuthFormCard>
  );
}
