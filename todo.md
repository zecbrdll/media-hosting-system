# Media Hosting System - TODO (Versão Simplificada)

## Fase 1: SQLite e Autenticação Simples
- [x] Migrar de MySQL para SQLite
- [x] Schema simples: users, media, sharing_links
- [x] Autenticação local (admin/admin)
- [x] Hash de senha com bcrypt

## Fase 2: APIs Essenciais
- [x] POST /api/auth/login - autenticação
- [x] POST /api/media/upload - upload de imagem/vídeo
- [x] GET /api/media/list - listar arquivos
- [x] POST /api/share/create - gerar link com expiração (sem limite ou 30 dias)
- [x] GET /share/:token - acessar arquivo compartilhado
- [x] DELETE /api/media/:id - deletar arquivo

## Fase 3: Frontend Cyberpunk Simples
- [x] Página de login (admin/admin)
- [x] Dashboard com upload drag-and-drop
- [x] Lista de arquivos com links
- [x] Opção de expiração ao compartilhar
- [x] Botão de copiar link

## Fase 4: Finalização
- [x] Testar fluxo completo
- [x] Documentação README
- [x] Deploy

## Fase 5: Novas Features
- [x] Painel de configurações (trocar usuário/senha)
- [x] Dashboard de espaço (usado vs disponível)
- [x] Monitoramento de armazenamento S3

## Fase 6: Modernização de Interface
- [x] Atualizar design com elementos modernos
- [x] Melhorar tipografia e espaçamento
- [x] Adicionar animações suaves
- [x] Melhorar responsividade mobile
