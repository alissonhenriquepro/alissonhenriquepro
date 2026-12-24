# 🚀 AL. Marketing Digital — Deploy Guide

## Estrutura de arquivos

```
deploy/
├── index.html                    ← Site principal (renomear se necessário)
├── admin.html                    ← Painel admin
├── netlify.toml                  ← Config do Netlify (obrigatório)
├── package.json                  ← Dependência do armazenamento de leads
└── netlify/
    ├── functions/
    │   ├── chat.mjs              ← Proxy da IA
    │   └── leads.mjs             ← Login do admin e leads
    └── lib/                      ← Autenticação e instruções da ALA
```

---

## Passo 1 — Criar conta no GitHub (gratuito)

1. Acesse https://github.com e crie uma conta
2. Clique em "New repository"
3. Nome: `alisson-marketing` (público ou privado)
4. Clique em "Create repository"
5. Faça upload de todos os arquivos desta pasta

---

## Passo 2 — Deploy no Netlify (gratuito)

1. Acesse https://netlify.com e crie conta com o GitHub
2. Clique em "Add new site" → "Import an existing project"
3. Escolha "GitHub" → selecione o repositório `alisson-marketing`
4. Em "Build settings":
   - Build command: (deixar vazio)
   - Publish directory: `.`
5. Clique em "Deploy site"
6. Seu site estará em: `https://nome-aleatorio.netlify.app`

---

## Passo 3 — Configurar a chave da IA e a senha do admin (OBRIGATÓRIO)

**Sem isso, a IA e o painel não funcionam.**

1. Acesse https://console.anthropic.com
2. Crie uma conta e vá em "API Keys"
3. Clique em "Create Key" → copie a chave
4. No painel do Netlify: **Site configuration → Environment variables**
5. Clique em "Add variable":
   - Key: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (sua chave)

   Repita para:
   - `ADMIN_PASSWORD`: senha nova, com 12 caracteres ou mais
   - `ADMIN_USER`: opcional (padrão: `alisson`)
6. Clique em "Save"
7. Vá em "Deploys" → "Trigger deploy" para aplicar

---

## Passo 4 — Personalizar seu domínio (opcional, ~R$40/ano)

1. Registre um domínio em https://registro.br (ex: alissonmarketing.com.br)
2. No Netlify: Site configuration → Domain management → Add domain
3. Siga as instruções de DNS

---

## Acesso ao Admin

URL: `https://seusite.netlify.app/admin`

Usuário e senha vêm das variáveis `ADMIN_USER` e `ADMIN_PASSWORD` (Passo 3). A senha nunca fica no código.

---

## Funcionalidades do Admin

| Módulo | O que faz |
|--------|-----------|
| 📊 Dashboard | Métricas, leads recentes, gráfico de investimentos |
| 👥 Leads | Todos os dados do formulário de 30 perguntas, filtros, status |
| 📄 Proposta IA | Gera proposta interna + teaser para cliente baseado no diagnóstico |
| ✍️ Conteúdo IA | Posts, artigos, scripts, e-mails, legendas de Reels, copy de anúncios |
| 📚 eBook IA | Estrutura completa + Capítulo 1 com exemplos locais de Alagoas |
| 🎯 Estratégia IA | Plano personalizado com KPIs, cronograma e investimento |
| 📈 Relatórios | Distribuição por investimento, desafio, segmento e funil |

---

## Como os leads aparecem no Admin

1. Visitante acessa o site
2. Passa pela triagem da ALA (IA)
3. Preenche o formulário de 30 perguntas
4. Ao final, os dados são gravados no servidor (Netlify Blobs)
5. O painel mostra os leads em qualquer dispositivo, após o login

A mensagem pré-preenchida do WhatsApp continua funcionando em paralelo.

---

## Suporte

📞 (84) 92001-9208
✉️ emailalissson@gmail.com
