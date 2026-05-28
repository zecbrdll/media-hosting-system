import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { Lock, User, HardDrive } from 'lucide-react';

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'password' | 'username' | 'storage'>('password');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const changePasswordMutation = trpc.settings.changePassword.useMutation();
  const changeUsernameMutation = trpc.settings.changeUsername.useMutation();
  const storageQuery = trpc.dashboard.storage.useQuery();

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Senhas não conferem' });
      return;
    }
    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Senha deve ter no mínimo 6 caracteres' });
      return;
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword,
        newPassword,
      });
      setMessage({ type: 'success', text: 'Senha alterada com sucesso!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Erro ao alterar senha' });
    }
  };

  const handleChangeUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newUsername.length < 3) {
      setMessage({ type: 'error', text: 'Usuário deve ter no mínimo 3 caracteres' });
      return;
    }

    try {
      await changeUsernameMutation.mutateAsync({
        newUsername,
        password: currentPassword,
      });
      setMessage({ type: 'success', text: 'Usuário alterado com sucesso!' });
      setNewUsername('');
      setCurrentPassword('');
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Erro ao alterar usuário' });
    }
  };

  if (!user) return null;

  const storageData = storageQuery.data;
  const usedGB = storageData ? (storageData.totalSize / (1024 * 1024 * 1024)).toFixed(2) : '0';
  const maxGB = storageData ? (storageData.maxSize / (1024 * 1024 * 1024)).toFixed(0) : '5';

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0e27', color: '#00f5ff', padding: '2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', color: '#ff006e', marginBottom: '0.5rem', textShadow: '0 0 10px rgba(255, 0, 110, 0.5)' }}>
            ⚙️ CONFIGURAÇÕES
          </h1>
          <p style={{ color: 'rgba(0, 245, 255, 0.7)' }}>Gerencie sua conta e armazenamento</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid rgba(0, 245, 255, 0.2)' }}>
          {(['password', 'username', 'storage'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: activeTab === tab ? '#ff006e' : 'transparent',
                color: activeTab === tab ? '#0a0e27' : '#00f5ff',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 'bold',
                borderBottom: activeTab === tab ? '3px solid #ff006e' : 'none',
                transition: 'all 200ms',
              }}
            >
              {tab === 'password' && <Lock size={16} style={{ marginRight: '0.5rem' }} />}
              {tab === 'username' && <User size={16} style={{ marginRight: '0.5rem' }} />}
              {tab === 'storage' && <HardDrive size={16} style={{ marginRight: '0.5rem' }} />}
              {tab === 'password' && 'Senha'}
              {tab === 'username' && 'Usuário'}
              {tab === 'storage' && 'Armazenamento'}
            </button>
          ))}
        </div>

        {/* Message */}
        {message && (
          <div style={{
            padding: '1rem',
            marginBottom: '1.5rem',
            backgroundColor: message.type === 'success' ? 'rgba(0, 200, 100, 0.2)' : 'rgba(255, 0, 110, 0.2)',
            border: `2px solid ${message.type === 'success' ? '#00c864' : '#ff006e'}`,
            borderRadius: '8px',
            color: message.type === 'success' ? '#00c864' : '#ff006e',
          }}>
            {message.text}
          </div>
        )}

        {/* Content */}
        <div style={{
          backgroundColor: 'rgba(0, 245, 255, 0.05)',
          border: '2px solid rgba(0, 245, 255, 0.2)',
          borderRadius: '8px',
          padding: '2rem',
        }}>
          {/* Password Tab */}
          {activeTab === 'password' && (
            <form onSubmit={handleChangePassword}>
              <h2 style={{ marginBottom: '1.5rem', color: '#ff006e' }}>Alterar Senha</h2>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#00f5ff' }}>
                  Senha Atual
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 245, 255, 0.1)',
                    border: '2px solid #00f5ff',
                    borderRadius: '4px',
                    color: '#00f5ff',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#00f5ff' }}>
                  Nova Senha
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 245, 255, 0.1)',
                    border: '2px solid #00f5ff',
                    borderRadius: '4px',
                    color: '#00f5ff',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#00f5ff' }}>
                  Confirmar Nova Senha
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 245, 255, 0.1)',
                    border: '2px solid #00f5ff',
                    borderRadius: '4px',
                    color: '#00f5ff',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={changePasswordMutation.isPending}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#ff006e',
                  color: '#0a0e27',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  opacity: changePasswordMutation.isPending ? 0.6 : 1,
                }}
              >
                {changePasswordMutation.isPending ? 'Alterando...' : 'Alterar Senha'}
              </button>
            </form>
          )}

          {/* Username Tab */}
          {activeTab === 'username' && (
            <form onSubmit={handleChangeUsername}>
              <h2 style={{ marginBottom: '1.5rem', color: '#ff006e' }}>Alterar Usuário</h2>
              
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#00f5ff' }}>
                  Usuário Atual
                </label>
                <input
                  type="text"
                  value={user.username}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 245, 255, 0.05)',
                    border: '2px solid rgba(0, 245, 255, 0.3)',
                    borderRadius: '4px',
                    color: 'rgba(0, 245, 255, 0.5)',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#00f5ff' }}>
                  Novo Usuário
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  required
                  minLength={3}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 245, 255, 0.1)',
                    border: '2px solid #00f5ff',
                    borderRadius: '4px',
                    color: '#00f5ff',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#00f5ff' }}>
                  Confirme com sua Senha
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 245, 255, 0.1)',
                    border: '2px solid #00f5ff',
                    borderRadius: '4px',
                    color: '#00f5ff',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={changeUsernameMutation.isPending}
                style={{
                  padding: '0.75rem 1.5rem',
                  backgroundColor: '#ff006e',
                  color: '#0a0e27',
                  border: 'none',
                  borderRadius: '4px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  opacity: changeUsernameMutation.isPending ? 0.6 : 1,
                }}
              >
                {changeUsernameMutation.isPending ? 'Alterando...' : 'Alterar Usuário'}
              </button>
            </form>
          )}

          {/* Storage Tab */}
          {activeTab === 'storage' && (
            <div>
              <h2 style={{ marginBottom: '1.5rem', color: '#ff006e' }}>Armazenamento</h2>
              
              {storageQuery.isLoading ? (
                <p>Carregando...</p>
              ) : storageData ? (
                <div>
                  {/* Progress Bar */}
                  <div style={{ marginBottom: '2rem' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem',
                    }}>
                      <span>Espaço Usado</span>
                      <span>{usedGB} GB / {maxGB} GB</span>
                    </div>
                    
                    <div style={{
                      width: '100%',
                      height: '30px',
                      backgroundColor: 'rgba(0, 245, 255, 0.1)',
                      border: '2px solid #00f5ff',
                      borderRadius: '4px',
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${storageData.percentUsed}%`,
                        backgroundColor: storageData.percentUsed > 80 ? '#ff006e' : '#00f5ff',
                        transition: 'width 300ms',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#0a0e27',
                        fontWeight: 'bold',
                        fontSize: '0.875rem',
                      }}>
                        {storageData.percentUsed > 10 && `${storageData.percentUsed.toFixed(1)}%`}
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                  }}>
                    <div style={{
                      backgroundColor: 'rgba(0, 245, 255, 0.1)',
                      border: '2px solid rgba(0, 245, 255, 0.2)',
                      borderRadius: '8px',
                      padding: '1rem',
                    }}>
                      <p style={{ color: 'rgba(0, 245, 255, 0.7)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                        Espaço Disponível
                      </p>
                      <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00f5ff' }}>
                        {(storageData.available / (1024 * 1024 * 1024)).toFixed(2)} GB
                      </p>
                    </div>

                    <div style={{
                      backgroundColor: 'rgba(0, 245, 255, 0.1)',
                      border: '2px solid rgba(0, 245, 255, 0.2)',
                      borderRadius: '8px',
                      padding: '1rem',
                    }}>
                      <p style={{ color: 'rgba(0, 245, 255, 0.7)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                        Total de Arquivos
                      </p>
                      <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00f5ff' }}>
                        {storageData.filesCount}
                      </p>
                    </div>

                    <div style={{
                      backgroundColor: 'rgba(0, 245, 255, 0.1)',
                      border: '2px solid rgba(0, 245, 255, 0.2)',
                      borderRadius: '8px',
                      padding: '1rem',
                    }}>
                      <p style={{ color: 'rgba(0, 245, 255, 0.7)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                        Percentual Usado
                      </p>
                      <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: storageData.percentUsed > 80 ? '#ff006e' : '#00f5ff' }}>
                        {storageData.percentUsed.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  {storageData.percentUsed > 80 && (
                    <div style={{
                      marginTop: '1.5rem',
                      padding: '1rem',
                      backgroundColor: 'rgba(255, 0, 110, 0.2)',
                      border: '2px solid #ff006e',
                      borderRadius: '8px',
                      color: '#ff006e',
                    }}>
                      ⚠️ Seu armazenamento está {storageData.percentUsed > 95 ? 'quase cheio!' : 'mais de 80% cheio.'}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ color: '#ff006e' }}>Erro ao carregar dados de armazenamento</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
