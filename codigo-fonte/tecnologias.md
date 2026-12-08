# Tecnologias e Stack do Projeto SMC

## Visão Geral

Plataforma de Controle de Treinamentos SMC — aplicação full-stack com backend Laravel e frontend React, servida via Inertia.js com SSR (Server-Side Rendering) utilizando Bun. Toda a infraestrutura roda em containers Docker.

---

## Backend

| Tecnologia | Versão | Função |
|---|---|---|
| **PHP** | ≥ 8.3 | Linguagem principal do backend |
| **Laravel** | 13.x | Framework web (rotas, ORM, migrations, queues) |
| **Laravel Octane** | 2.x | Servidor de alta performance com Swoole |
| **Inertia.js (server)** | 2.x | Bridge entre Laravel e o frontend React (sem API REST) |
| **Spatie Permissions** | 6.x | Gerenciamento de roles e permissões |
| **JWT Auth (tymon)** | 2.x | Autenticação via JSON Web Tokens |
| **Google2FA** | 2.x | Autenticação em dois fatores (2FA) |
| **BaconQRCode** | 3.x | Geração de QR codes para 2FA |
| **Sentry** | 4.x | Monitoramento de erros em produção |

### Dev Tools (Backend)

| Ferramenta | Função |
|---|---|
| **Laravel Debugbar** | Debug toolbar no navegador |
| **Laravel Telescope** | Dashboard de requisições, jobs, logs |
| **Laravel Pail** | Tail de logs em tempo real |
| **Laravel Pint** | Code style fixer (PSR-12) |
| **OPCodes Log Viewer** | Visualizador de logs web |
| **PHPUnit** | Testes unitários e de integração |
| **Mockery** | Mocking para testes |
| **FakerPHP** | Geração de dados fake para testes/seeders |

---

## Frontend

| Tecnologia | Versão | Função |
|---|---|---|
| **React** | 19.x | Biblioteca UI (componentes reativos) |
| **TypeScript** | 5.x | Tipagem estática para JavaScript |
| **Inertia.js (client)** | 2.x | Navegação SPA sem API — conecta React ao Laravel |
| **TailwindCSS** | 4.x | Framework CSS utility-first |
| **Vite** | 6.x | Bundler e dev server com HMR |
| **Bun** | latest | Runtime JS para SSR (Server-Side Rendering) |

### Arquitetura do Frontend (Atomic Design)

O frontend segue o padrão **Atomic Design** para organização dos componentes:

```
resources/js/
├── Atoms/            # Componentes primitivos (botões, inputs, ícones)
├── Molecules/        # Composições de atoms (campos de formulário, cards)
├── Organisms/        # Seções completas (headers, sidebars, tabelas)
├── Templates/        # Layouts de página (grid, estrutura)
├── Layouts/          # Layouts compartilhados (autenticado, público)
├── Pages/            # Páginas Inertia (mapeiam para rotas Laravel)
│   └── Auth/         # Páginas de autenticação (Login, Register)
├── components/       # Componentes complementares (atoms, molecules, organisms, templates)
├── types/            # Tipos TypeScript compartilhados
├── app.tsx           # Entry point da aplicação React
└── ssr.tsx           # Entry point do SSR com Bun
```

### Configurações Importantes

- **Path alias**: `@/` → `resources/js/` (configurado em `tsconfig.json` e `vite.config.ts`)
- **HMR**: React Fast Refresh habilitado via `@vitejs/plugin-react`
- **SSR**: Bun rodando em container separado (porta 13714)
- **Vite Dev Server**: Porta 5173 com polling para compatibilidade Docker

---

## Infraestrutura (Docker)

| Serviço | Imagem / Build | Porta | Função |
|---|---|---|---|
| **Laravel** | PHP 8.5 + Octane + Swoole | `8000` | API + renderização Inertia |
| **Bun SSR** | Build customizado | `13714`, `5173` | SSR React + Vite dev server |
| **PostgreSQL** | `postgres:17-alpine` | `5432` | Banco de dados principal |
| **DragonflyDB** | `dragonfly:latest` | `6379` | Cache e filas (drop-in Redis, multi-threaded) |
| **HashiCorp Vault** | `vault:1.18` | `8200` | Gestão de segredos (secrets) |

### Rede

- Todos os containers conectados via bridge network `SMC_BRIDGE_NET`
- Healthchecks configurados em todos os serviços
- Security: `no-new-privileges`, `cap_drop: ALL` onde aplicável

---

## Módulos do Backend (Modular Architecture)

O backend segue uma arquitetura modular dentro de `app/Modules/`:

| Módulo | Descrição |
|---|---|
| **Dashboard** | Painel principal / visão geral |
| **Treinamento** | Gestão de treinamentos (CRUD, models, controllers) |
| **Trem** | Módulo adicional do sistema |

---

## Resumo da Stack

```
┌─────────────────────────────────────────────────┐
│                   FRONTEND                       │
│  React 19 + TypeScript + TailwindCSS 4           │
│  Inertia.js (SPA sem API) + Atomic Design        │
│  Vite 6 (bundler) + Bun (SSR)                    │
├─────────────────────────────────────────────────┤
│                   BACKEND                        │
│  Laravel 13 + PHP 8.3+ + Octane/Swoole           │
│  JWT Auth + Google 2FA + Spatie Permissions       │
│  Arquitetura modular (Modules/)                  │
├─────────────────────────────────────────────────┤
│                INFRAESTRUTURA                    │
│  Docker Compose (dev/prod)                       │
│  PostgreSQL 17 + DragonflyDB + Vault             │
│  Caddy (reverse proxy)                           │
└─────────────────────────────────────────────────┘
```
