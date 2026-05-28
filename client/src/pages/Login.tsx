import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { useLocation } from 'wouter';
import { Mail, Lock } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');
  const [, setLocation] = useLocation();

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: () => {
      setLocation('/dashboard');
    },
    onError: (err) => {
      setError(err.message || 'Login failed');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    loginMutation.mutate({ username, password });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 50%, #0f1a35 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* Animated background orbs */}
      <div style={{
        position: 'absolute',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(255, 0, 110, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        top: '-200px',
        left: '-200px',
        animation: 'float 6s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(0, 245, 255, 0.08) 0%, transparent 70%)',
        borderRadius: '50%',
        bottom: '-150px',
        right: '-150px',
        animation: 'float 8s ease-in-out infinite 1s',
      }} />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(30px, -30px); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .login-container {
          animation: slideIn 0.7s ease-out;
        }
        input::placeholder {
          color: rgba(0, 245, 255, 0.3);
        }
      `}</style>

      {/* Login Container */}
      <div className="login-container" style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        maxWidth: '440px',
        padding: '1.5rem',
      }}>
        {/* Logo Section */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{
            fontSize: '2.5rem',
            fontWeight: '900',
            background: 'linear-gradient(135deg, #ff006e 0%, #00f5ff 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '0.5rem',
            letterSpacing: '-0.02em',
          }}>
            NEXUS
          </div>
          <div style={{
            color: 'rgba(0, 245, 255, 0.6)',
            fontSize: '0.875rem',
            fontWeight: '600',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}>
            Media Hosting System
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(10, 14, 39, 0.7)',
          backdropFilter: 'blur(30px)',
          border: '1px solid rgba(0, 245, 255, 0.15)',
          borderRadius: '20px',
          padding: '2.5rem 2rem',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(0, 245, 255, 0.1)',
        }}>
          <form onSubmit={handleSubmit}>
            {/* Username Field */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                color: '#00f5ff',
                fontSize: '0.8rem',
                fontWeight: '700',
                marginBottom: '0.75rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}>
                <Mail size={14} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
                Usuário
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  background: 'rgba(0, 245, 255, 0.04)',
                  border: '1px solid rgba(0, 245, 255, 0.2)',
                  borderRadius: '10px',
                  color: '#00f5ff',
                  fontSize: '0.95rem',
                  fontFamily: 'inherit',
                  transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#00f5ff';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 245, 255, 0.15), inset 0 0 10px rgba(0, 245, 255, 0.05)';
                  e.currentTarget.style.background = 'rgba(0, 245, 255, 0.08)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(0, 245, 255, 0.2)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.background = 'rgba(0, 245, 255, 0.04)';
                }}
              />
            </div>

            {/* Password Field */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{
                display: 'block',
                color: '#00f5ff',
                fontSize: '0.8rem',
                fontWeight: '700',
                marginBottom: '0.75rem',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}>
                <Lock size={14} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  background: 'rgba(0, 245, 255, 0.04)',
                  border: '1px solid rgba(0, 245, 255, 0.2)',
                  borderRadius: '10px',
                  color: '#00f5ff',
                  fontSize: '0.95rem',
                  fontFamily: 'inherit',
                  transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#00f5ff';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 245, 255, 0.15), inset 0 0 10px rgba(0, 245, 255, 0.05)';
                  e.currentTarget.style.background = 'rgba(0, 245, 255, 0.08)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(0, 245, 255, 0.2)';
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.background = 'rgba(0, 245, 255, 0.04)';
                }}
              />
            </div>

            {/* Error */}
            {error && (
              <div style={{
                marginBottom: '1.5rem',
                padding: '1rem',
                background: 'rgba(255, 0, 110, 0.08)',
                border: '1px solid rgba(255, 0, 110, 0.3)',
                borderRadius: '10px',
                color: '#ff6b9d',
                fontSize: '0.875rem',
                lineHeight: '1.5',
              }}>
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loginMutation.isPending}
              style={{
                width: '100%',
                padding: '0.95rem 1.5rem',
                background: loginMutation.isPending 
                  ? 'rgba(255, 0, 110, 0.5)' 
                  : 'linear-gradient(135deg, #ff006e 0%, #ff3d7f 100%)',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontSize: '0.95rem',
                fontWeight: '700',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: loginMutation.isPending ? 'not-allowed' : 'pointer',
                transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: loginMutation.isPending 
                  ? 'none'
                  : '0 8px 20px rgba(255, 0, 110, 0.25)',
              }}
              onMouseEnter={(e) => {
                if (!loginMutation.isPending) {
                  e.currentTarget.style.boxShadow = '0 12px 30px rgba(255, 0, 110, 0.4)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(255, 0, 110, 0.25)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {loginMutation.isPending ? 'Autenticando...' : 'Entrar'}
            </button>
          </form>

          {/* Footer */}
          <div style={{
            marginTop: '1.5rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid rgba(0, 245, 255, 0.1)',
            textAlign: 'center',
            color: 'rgba(0, 245, 255, 0.4)',
            fontSize: '0.75rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>
            Credenciais padrão: admin / admin
          </div>
        </div>
      </div>
    </div>
  );
}
