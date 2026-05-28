# Media Hosting System - MEDIA NEXUS

Uma plataforma **cyberpunk** de hospedagem e compartilhamento de mídias com autenticação local, upload de imagens e vídeos, e geração de links públicos com expiração configurável.

---

## 🎨 Características

- **Autenticação Local**: Login com usuário/senha (credenciais padrão: `admin`/`admin`)
- **Upload de Mídias**: Suporte para imagens (PNG, JPG, JPEG, GIF, etc.) e vídeos (MP4, WebM, etc.)
- **Armazenamento em S3**: Todos os arquivos são armazenados de forma segura em S3
- **Links de Compartilhamento**: Gere links públicos com expiração (sem limite ou 30 dias)
- **Dashboard Cyberpunk**: Interface visual futurista com tema neon (rosa, ciano e preto profundo)
- **Gerenciamento Simples**: Upload, listagem, compartilhamento e exclusão de arquivos

---

## 🚀 Início Rápido

### Instalação

```bash
cd /home/ubuntu/media-hosting-system
pnpm install
```

### Desenvolvimento

```bash
pnpm dev
```

O servidor estará disponível em `http://localhost:3000`

### Build para Produção

```bash
pnpm build
pnpm start
```

---

## 🔐 Autenticação

### Credenciais Padrão

```
Usuário: admin
Senha: admin
```

A autenticação é gerenciada localmente com armazenamento JSON. Senhas são hashadas com bcrypt.

---

## 📋 Como Usar

### 1. Login

1. Acesse a página de login
2. Insira as credenciais (`admin`/`admin`)
3. Clique em **AUTHENTICATE**

### 2. Upload de Arquivos

1. Navegue até a aba **UPLOAD**
2. Arraste e solte arquivos ou clique para selecionar
3. Escolha a expiração: **Never** (sem limite) ou **30 Days** (30 dias)
4. Os arquivos serão enviados automaticamente para S3

### 3. Gerenciar Arquivos

1. Navegue até a aba **MEDIA**
2. Visualize todos os arquivos enviados
3. Para compartilhar:
   - Clique no botão **Share** (ícone de cópia)
   - O link será copiado automaticamente para a área de transferência
4. Para deletar:
   - Clique no ícone de lixeira

### 4. Acessar Arquivos Compartilhados

Links compartilhados têm o formato: `https://seu-dominio.com/share/TOKEN`

Qualquer pessoa com o link pode acessar o arquivo (se não tiver expirado).

---

## 🎨 Design Cyberpunk

A interface utiliza uma estética futurista com:

- **Cores**: Rosa neon (#ff006e), Ciano elétrico (#00f5ff), Preto profundo (#0a0e27)
- **Tipografia**: Sans-serif geométrica bold com efeitos de brilho
- **Elementos HUD**: Linhas técnicas finas, colchetes de canto, efeitos de scan
- **Atmosfera**: Interface digital futurista com visual de letreiro de neon

---

## 📁 Estrutura do Projeto

```
media-hosting-system/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── pages/            # Páginas (Login, Dashboard)
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── lib/trpc.ts       # Cliente tRPC
│   │   └── index.css         # Estilos cyberpunk
│   └── index.html
├── server/                    # Backend Express + tRPC
│   ├── routers.ts            # Definição de procedimentos tRPC
│   ├── storage-json.ts       # Armazenamento local em JSON
│   ├── auth.ts               # Lógica de autenticação
│   └── _core/                # Infraestrutura do servidor
├── drizzle/                   # Configuração de banco de dados
└── package.json
```

---

## 🔌 APIs (tRPC)

### Autenticação

```typescript
trpc.auth.login.mutate({ username, password })
trpc.auth.logout.mutate()
trpc.auth.me.query()
```

### Mídias

```typescript
trpc.media.upload.mutate({ filename, fileType, mimeType, data })
trpc.media.list.query()
trpc.media.delete.mutate({ mediaId })
```

### Compartilhamento

```typescript
trpc.sharing.createLink.mutate({ mediaId, expiresIn })
```

### Dashboard

```typescript
trpc.dashboard.stats.query()
```

---

## 🛠️ Tecnologias

- **Frontend**: React 19, Tailwind CSS 4, Wouter (routing)
- **Backend**: Express 4, tRPC 11, Node.js
- **Armazenamento**: S3 (Manus Storage), JSON local
- **Autenticação**: bcrypt, JWT
- **Build**: Vite, esbuild

---

## 📝 Notas Importantes

1. **Armazenamento de Arquivos**: Todos os arquivos são salvos em S3. O banco de dados local (JSON) armazena apenas metadados.

2. **Expiração de Links**: Links com expiração de 30 dias serão automaticamente inválidos após esse período.

3. **Segurança**: 
   - Senhas são hashadas com bcrypt
   - Sessões são gerenciadas com JWT
   - Acesso a arquivos compartilhados é controlado por token único

4. **Desenvolvimento**: O servidor de desenvolvimento utiliza hot reload automático com Vite.

---

## 🐛 Troubleshooting

### Servidor não inicia

```bash
# Limpar dependências e reinstalar
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm dev
```

### Erro ao fazer upload

- Verifique se o arquivo é uma imagem ou vídeo válido
- Confirme se há espaço disponível em S3
- Verifique os logs do servidor

### Não consegue acessar arquivo compartilhado

- Verifique se o link não expirou
- Confirme se o token está correto
- Verifique se o arquivo ainda existe no S3

---

## 📞 Suporte

Para problemas ou sugestões, verifique os logs do servidor em `.manus-logs/devserver.log`.

---

**Versão**: 1.0.0  
**Última atualização**: Maio 2026  
**Status**: Produção
