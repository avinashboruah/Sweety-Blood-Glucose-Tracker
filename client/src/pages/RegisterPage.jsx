import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormCard from '../components/AuthFormCard';
import { useAuth } from '../context/authContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Name, email, and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate('/login', {
        replace: true,
        state: { notice: 'Account created! Please sign in.' },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormCard
      title="Create your logbook"
      subtitle="Register an account to track your daily blood glucose."
      error={error}
      onSubmit={handleSubmit}
      submitting={submitting}
      submitLabel="Create account"
      footerText="Already have an account?"
      footerLinkText="Log in"
      footerTo="/login"
    >
      <label className="block space-y-1.5">
        <span className="block text-sm font-medium text-[#3b352e]">Full name</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Alex Rivera"
          className="paper-input"
        />
      </label>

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
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a password"
          className="paper-input"
        />
      </label>
    </AuthFormCard>
  );
}
