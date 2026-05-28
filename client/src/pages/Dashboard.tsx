import { useState, useRef } from 'react';
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { LogOut, Upload, Trash2, Copy, Check, Settings } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload' | 'media'>('dashboard');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [expiresIn, setExpiresIn] = useState<'never' | '30days'>('never');
  const [copiedLink, setCopiedLink] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const statsQuery = trpc.dashboard.stats.useQuery(undefined, { enabled: !!user });
  const mediaListQuery = trpc.media.list.useQuery(undefined, { enabled: !!user });
  const uploadMutation = trpc.media.upload.useMutation({
    onSuccess: () => {
      mediaListQuery.refetch();
      statsQuery.refetch();
    },
  });
  const deleteMutation = trpc.media.delete.useMutation({
    onSuccess: () => {
      mediaListQuery.refetch();
      statsQuery.refetch();
    },
  });
  const shareMutation = trpc.sharing.createLink.useMutation();

  const handleLogout = async () => {
    await logout();
    setLocation('/login');
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };

  const handleFiles = async (files: FileList) => {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');

      if (!isImage && !isVideo) {
        alert('Only images and videos are supported');
        continue;
      }

      setUploading(true);
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        try {
          await uploadMutation.mutateAsync({
            filename: file.name,
            fileType: isImage ? 'image' : 'video',
            mimeType: file.type,
            data: base64,
          });
        } catch (error) {
          console.error('Upload failed:', error);
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateShare = async (mediaId: number) => {
    try {
      const media = mediaListQuery.data?.find(m => m.id === mediaId);
      if (!media) return;
      
      await shareMutation.mutateAsync({
        mediaId,
        expiresIn,
      });
      
      const shareUrl = `${window.location.origin}/files/${media.filename}`;
      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(mediaId);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch (error) {
      console.error('Failed to create share link:', error);
    }
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0a0e27', color: '#00f5ff' }}>
      {/* Header */}
      <header style={{ borderBottom: '2px solid #00f5ff', backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(10px)' }}>
        <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'black', color: '#00f5ff', marginBottom: '0.5rem' }}>MEDIA NEXUS</h1>
            <p style={{ fontSize: '0.75rem', color: 'rgba(0, 245, 255, 0.5)' }}>[ ADMIN PANEL ]</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontWeight: 'bold' }}>{user.name || user.username}</p>
              <p style={{ fontSize: '0.75rem', color: 'rgba(0, 245, 255, 0.5)' }}>{user.role.toUpperCase()}</p>
            </div>
            <a
              href="/settings"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#ff006e',
                color: '#0a0e27',
                border: 'none',
                borderRadius: '4px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 200ms',
                textDecoration: 'none',
              }}
            >
              <Settings size={16} /> Configurações
            </a>
            <button
              onClick={handleLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                backgroundColor: '#00f5ff',
                color: '#0a0e27',
                border: 'none',
                borderRadius: '4px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 200ms',
              }}
              onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 245, 255, 0.5)'}
              onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
            >
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '2rem 1rem' }}>
        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid rgba(0, 245, 255, 0.2)' }}>
          {(['dashboard', 'upload', 'media'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '0.75rem 1.5rem',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                transition: 'all 200ms',
                color: activeTab === tab ? '#ff006e' : 'rgba(0, 245, 255, 0.5)',
                borderBottom: activeTab === tab ? '2px solid #ff006e' : 'none',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.875rem',
              }}
            >
              [ {tab} ]
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div style={{
              backgroundColor: 'rgba(0, 245, 255, 0.1)',
              border: '2px solid #00f5ff',
              padding: '1.5rem',
              borderRadius: '4px',
              boxShadow: '0 0 20px rgba(0, 245, 255, 0.2)',
            }}>
              <p style={{ fontSize: '0.875rem', color: 'rgba(0, 245, 255, 0.7)', marginBottom: '0.5rem' }}>Total Files</p>
              <p style={{ fontSize: '2rem', fontWeight: 'black', color: '#ff006e' }}>
                {statsQuery.data?.totalFiles || 0}
              </p>
            </div>

            <div style={{
              backgroundColor: 'rgba(0, 245, 255, 0.1)',
              border: '2px solid #00f5ff',
              padding: '1.5rem',
              borderRadius: '4px',
              boxShadow: '0 0 20px rgba(0, 245, 255, 0.2)',
            }}>
              <p style={{ fontSize: '0.875rem', color: 'rgba(0, 245, 255, 0.7)', marginBottom: '0.5rem' }}>Total Size</p>
              <p style={{ fontSize: '2rem', fontWeight: 'black', color: '#ff006e' }}>
                {statsQuery.data ? (statsQuery.data.totalSize / (1024 * 1024)).toFixed(2) : 0} MB
              </p>
            </div>

            <div style={{
              backgroundColor: 'rgba(0, 245, 255, 0.1)',
              border: '2px solid #00f5ff',
              padding: '1.5rem',
              borderRadius: '4px',
              boxShadow: '0 0 20px rgba(0, 245, 255, 0.2)',
            }}>
              <p style={{ fontSize: '0.875rem', color: 'rgba(0, 245, 255, 0.7)', marginBottom: '0.5rem' }}>Images</p>
              <p style={{ fontSize: '2rem', fontWeight: 'black', color: '#ff006e' }}>
                {statsQuery.data?.imageCount || 0}
              </p>
            </div>
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragActive ? '#ff006e' : '#00f5ff'}`,
                borderRadius: '8px',
                padding: '3rem',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: dragActive ? 'rgba(255, 0, 110, 0.1)' : 'rgba(0, 245, 255, 0.05)',
                transition: 'all 200ms',
              }}
            >
              <Upload size={48} style={{ margin: '0 auto 1rem', color: '#ff006e' }} />
              <p style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                Drag & Drop your files here
              </p>
              <p style={{ color: 'rgba(0, 245, 255, 0.7)', fontSize: '0.875rem' }}>
                or click to browse (Images & Videos)
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
              style={{ display: 'none' }}
            />

            {uploading && (
              <p style={{ marginTop: '1rem', color: '#ff006e', fontWeight: 'bold' }}>Uploading...</p>
            )}

            <div style={{ marginTop: '2rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                Expiration:
              </label>
              <select
                value={expiresIn}
                onChange={(e) => setExpiresIn(e.target.value as 'never' | '30days')}
                style={{
                  padding: '0.5rem',
                  backgroundColor: '#0a0e27',
                  color: '#00f5ff',
                  border: '2px solid #00f5ff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <option value="never">Never</option>
                <option value="30days">30 Days</option>
              </select>
            </div>
          </div>
        )}

        {/* Media Tab */}
        {activeTab === 'media' && (
          <div>
            {mediaListQuery.isLoading ? (
              <p>Loading...</p>
            ) : mediaListQuery.data && mediaListQuery.data.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                {mediaListQuery.data.map((media) => (
                  <div
                    key={media.id}
                    style={{
                      backgroundColor: 'rgba(0, 245, 255, 0.1)',
                      border: '2px solid #00f5ff',
                      borderRadius: '4px',
                      overflow: 'hidden',
                      transition: 'all 200ms',
                    }}
                  >
                    {media.fileType === 'image' ? (
                      <img
                        src={media.storageUrl}
                        alt={media.filename}
                        style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                      />
                    ) : (
                      <video
                        src={media.storageUrl}
                        style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                      />
                    )}
                    <div style={{ padding: '1rem' }}>
                      <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem', wordBreak: 'break-word' }}>
                        {media.filename}
                      </p>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => handleCreateShare(media.id)}
                          style={{
                            flex: 1,
                            padding: '0.5rem',
                            backgroundColor: '#ff006e',
                            color: '#0a0e27',
                            border: 'none',
                            borderRadius: '4px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.25rem',
                            transition: 'all 200ms',
                          }}
                          title={`/files/${media.filename}`}
                        >
                          {copiedLink === media.id ? <Check size={14} /> : <Copy size={14} />}
                          {copiedLink === media.id ? 'Copied' : 'Share'}
                        </button>
                        <button
                          onClick={() => deleteMutation.mutate({ mediaId: media.id })}
                          style={{
                            padding: '0.5rem',
                            backgroundColor: 'transparent',
                            color: '#ff006e',
                            border: '2px solid #ff006e',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: 'rgba(0, 245, 255, 0.5)' }}>No files uploaded yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
