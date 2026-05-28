import { useEffect } from 'react';
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from 'wouter';

export default function Home() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading) {
      if (user) {
        setLocation('/dashboard');
      } else {
        setLocation('/login');
      }
    }
  }, [user, loading, setLocation]);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0a0e27',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'black', color: '#00f5ff', marginBottom: '1rem' }}>
          MEDIA NEXUS
        </h1>
        <p style={{ color: 'rgba(0, 245, 255, 0.5)' }}>Loading...</p>
      </div>
    </div>
  );
}
