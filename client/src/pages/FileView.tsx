import { useRoute } from 'wouter';
import { trpc } from '@/lib/trpc';

export default function FileView() {
  const [match, params] = useRoute('/files/:filename');
  const mediaListQuery = trpc.media.list.useQuery(undefined, { 
    enabled: !!match 
  });

  if (!match) return null;

  const filename = params?.filename;
  const mediaData = mediaListQuery.data?.find((m: any) => m.filename === filename);

  if (mediaListQuery.isLoading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#0a0e27', 
        color: '#00f5ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <p>Carregando...</p>
      </div>
    );
  }

  if (!mediaData) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: '#0a0e27', 
        color: '#ff006e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        textAlign: 'center',
        padding: '2rem'
      }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>❌ Erro</h1>
        <p>Arquivo não encontrado</p>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#0a0e27', 
      color: '#00f5ff',
      padding: '2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        maxWidth: '90%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1 style={{ 
          marginBottom: '1rem', 
          color: '#ff006e',
          textShadow: '0 0 10px rgba(255, 0, 110, 0.5)'
        }}>
          {mediaData.filename}
        </h1>

        {mediaData.fileType === 'image' ? (
          <img 
            src={mediaData.storageUrl} 
            alt={mediaData.filename}
            style={{
              maxWidth: '100%',
              maxHeight: '80vh',
              borderRadius: '8px',
              border: '2px solid #00f5ff',
              boxShadow: '0 0 20px rgba(0, 245, 255, 0.3)'
            }}
          />
        ) : (
          <video 
            src={mediaData.storageUrl}
            controls
            style={{
              maxWidth: '100%',
              maxHeight: '80vh',
              borderRadius: '8px',
              border: '2px solid #00f5ff',
              boxShadow: '0 0 20px rgba(0, 245, 255, 0.3)'
            }}
          />
        )}

        <p style={{ 
          marginTop: '1rem', 
          color: 'rgba(0, 245, 255, 0.7)',
          fontSize: '0.875rem'
        }}>
          Tamanho: {(mediaData.fileSize / (1024 * 1024)).toFixed(2)} MB
        </p>
      </div>
    </div>
  );
}
