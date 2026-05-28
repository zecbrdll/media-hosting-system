# 📦 Media Hosting System - Guia de Instalação Netlify

## ⚠️ Importante

Este projeto usa Node.js com Express backend. **Netlify Functions** tem limitações para aplicações full-stack. Para melhor compatibilidade, recomendamos:

1. **Opção 1 (Recomendada)**: Deploy em Render, Railway ou Heroku
2. **Opção 2**: Usar Netlify + Backend separado (Supabase, Firebase)
3. **Opção 3**: Deploy em servidor próprio/VPS

---

## 🚀 Deploy em Netlify (Limitado)

### Pré-requisitos

- Conta no Netlify (https://netlify.com)
- Conta no GitHub
- Variáveis de ambiente configuradas

### Passo 1: Preparar Repositório GitHub

```bash
# Clone ou fork este repositório
git clone https://github.com/seu-usuario/media-hosting-system.git
cd media-hosting-system

# Crie um repositório no GitHub e faça push
git remote add origin https://github.com/seu-usuario/media-hosting-system.git
git branch -M main
git push -u origin main
```

### Passo 2: Conectar ao Netlify

1. Acesse https://app.netlify.com
2. Clique em **"New site from Git"**
3. Selecione **GitHub** e autorize
4. Escolha o repositório `media-hosting-system`
5. Configure as variáveis de ambiente (veja abaixo)

### Passo 3: Variáveis de Ambiente

No Netlify, vá para **Site Settings → Environment Variables** e adicione:

```
DATABASE_URL=seu-banco-de-dados-url
JWT_SECRET=sua-chave-secreta-aleatoria
VITE_APP_ID=seu-app-id
VITE_FRONTEND_FORGE_API_KEY=sua-chave-api
VITE_FRONTEND_FORGE_API_URL=sua-url-api
```

### Passo 4: Build Settings

- **Build command**: `pnpm build`
- **Publish directory**: `dist`
- **Node version**: `22.13.0`

---

## 🎯 Alternativa: Deploy em Render (Recomendado)

### Passo 1: Criar Conta

Acesse https://render.com e crie uma conta gratuita.

### Passo 2: Conectar GitHub

1. Clique em **"New +"**
2. Selecione **"Web Service"**
3. Conecte seu repositório GitHub
4. Selecione `media-hosting-system`

### Passo 3: Configurar Serviço

- **Name**: `media-hosting-system`
- **Environment**: `Node`
- **Build Command**: `pnpm install && pnpm build`
- **Start Command**: `pnpm start`
- **Region**: Escolha a mais próxima

### Passo 4: Variáveis de Ambiente

Adicione as mesmas variáveis listadas acima em **Environment**.

### Passo 5: Deploy

Clique em **"Create Web Service"** e aguarde o deploy.

---

## 🎯 Alternativa: Deploy em Railway

### Passo 1: Criar Conta

Acesse https://railway.app e crie uma conta.

### Passo 2: Novo Projeto

1. Clique em **"New Project"**
2. Selecione **"Deploy from GitHub"**
3. Autorize e escolha o repositório

### Passo 3: Configurar

Railway detectará automaticamente como Node.js. Configure:

- **Start Command**: `pnpm start`
- **Build Command**: `pnpm build`

### Passo 4: Variáveis de Ambiente

Adicione as variáveis no painel do Railway.

### Passo 5: Deploy

Railway fará deploy automaticamente a cada push no GitHub.

---

## 🔐 Credenciais Padrão

```
Usuário: admin
Senha: admin
```

**Importante**: Mude a senha após o primeiro login!

---

## 📝 Estrutura do Projeto

```
media-hosting-system/
├── client/              # Frontend React
├── server/              # Backend Express
├── drizzle/             # Banco de dados
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

---

## 🛠️ Desenvolvimento Local

### Instalação

```bash
# Instalar dependências
pnpm install

# Iniciar servidor de desenvolvimento
pnpm dev
```

Acesse http://localhost:3000

### Build para Produção

```bash
pnpm build
pnpm start
```

---

## 🌐 Domínio Customizado

### Netlify

1. Vá para **Site Settings → Domain Management**
2. Clique em **"Add custom domain"**
3. Siga as instruções para configurar DNS

### Render/Railway

1. Vá para **Settings → Custom Domain**
2. Adicione seu domínio
3. Configure os registros DNS conforme instruído

---

## 🐛 Troubleshooting

### Build falha com erro de dependências

```bash
# Limpar cache e reinstalar
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm build
```

### Porta não disponível localmente

```bash
# Usar porta diferente
PORT=3001 pnpm dev
```

### Erro de conexão com banco de dados

- Verifique se `DATABASE_URL` está correto
- Confirme se o banco de dados está acessível
- Verifique firewall/whitelist de IP

### Vídeos não aparecem

- Verifique se S3/Storage está configurado
- Confirme se as credenciais de armazenamento são válidas
- Verifique CORS headers

---

## 📞 Suporte

Para problemas ou dúvidas:

1. Verifique os logs do servidor
2. Consulte a documentação do provedor de hosting
3. Revise as variáveis de ambiente

---

## 🚀 Próximos Passos

1. **Customizar marca**: Editar logo e cores em `client/src/index.css`
2. **Adicionar usuários**: Implementar gerenciamento de usuários
3. **Backup**: Configurar backup automático do banco de dados
4. **Monitoramento**: Adicionar ferramentas de monitoramento (Sentry, etc)

---

**Versão**: 1.0.0  
**Última atualização**: Maio 2026
