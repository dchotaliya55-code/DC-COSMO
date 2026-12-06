'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import type { Entry } from './content';
import { BrandLogo } from './brand';

export default function StudioAuth({
  branding,
  configured,
}: {
  branding?: Entry;
  configured: boolean;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || 'Sign-in failed.');
        setBusy(false);
        return;
      }
      window.location.href = '/studio';
    } catch {
      setError('Network error. Please try again.');
      setBusy(false);
    }
  }

  return (
    <main className="access">
      <div className="access-card">
        <BrandLogo branding={branding} />
        <span className="eyebrow">
          <Lock size={14} />
          Owner access only
        </span>
        <h1>
          Your clinic.
          <br />
          Your content studio.
        </h1>

        {!configured ? (
          <div className="access-form">
            <p className="access-status error" role="alert">
              Studio login is not configured yet. Set <code>OWNER_EMAIL</code> and{' '}
              <code>STUDIO_PASSWORD</code> in your environment variables, then reload.
            </p>
            <Link href="/" className="textlink access-toggle">
              <ArrowLeft size={15} />
              Back to website
            </Link>
          </div>
        ) : (
          <form className="access-form" onSubmit={handleSubmit}>
            <p>
              Sign in with your clinic owner email and studio password to manage products,
              treatments, images and updates.
            </p>
            {error && (
              <p className="access-status error" role="alert">
                {error}
              </p>
            )}
            <label>
              Owner email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@dccosmo.local"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio password"
              />
            </label>
            <button type="submit" className="button" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in to Studio'}
            </button>
            <Link href="/" className="textlink access-toggle">
              <ArrowLeft size={15} />
              Back to website
            </Link>
          </form>
        )}
      </div>
    </main>
  );
}
