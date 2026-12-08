# Código-fonte · SMC Plataforma de Controle de Treinamentos

A aplicação inteira (Laravel, React, serviço em Python e a configuração do Docker) fica nesta pasta.
Para a visão geral do projeto, veja o [README da raiz](../README.md).

## Pré-requisitos

- Docker e Docker Compose
- [`just`](https://github.com/casey/just)

## Primeiros passos

```bash
cp .env.example .env
just up           # sobe Laravel, frontend (Bun SSR), PostgreSQL, DragonflyDB, FastAPI, Reverb e Vault
just health       # confere se todos os serviços responderam
just migrate      # cria as tabelas
just seed         # admin, perfis, categorias e os funcionários de exemplo
```

### Usuário admin e funcionários de exemplo

Nenhuma senha fica no código. Os seeders leem do `.env`:

| Variável | Para quê |
|---|---|
| `ADMIN_EMAIL` | e-mail do admin inicial (padrão `admin@smc.local`) |
| `ADMIN_PASSWORD` | senha do admin. Vazia: o seeder gera uma e mostra uma vez no terminal |
| `FUNCIONARIOS_CSV` | CSV com a base de funcionários (padrão `funcionarios_exemplo.csv`, com pessoas inventadas) |
| `SEED_EMAIL_DOMAIN` | domínio do e-mail criado para cada funcionário (padrão `smc.local`) |
| `SEED_DEFAULT_PASSWORD` | senha inicial dos funcionários. Vazia: uma aleatória (eles usam "esqueci a senha") |

## Comandos do dia a dia

```bash
just down                      # para os serviços
just shell backend             # terminal no contêiner do Laravel
just shell db                  # psql no PostgreSQL
just artisan "route:list"      # qualquer comando do artisan
just migrate-rollback          # desfaz a última migration
just artisan "migrate:fresh --seed"   # recria o banco do zero
```

## Testes

```bash
just test                                   # todos, em paralelo, dentro do Docker
just artisan "test --filter=CsvImportTest"  # um teste específico
just test-auth                              # só a autenticação
```

Os testes do PHPUnit usam SQLite em memória, então também rodam fora do Docker:

```bash
php artisan test --filter=NomeDaClasse
```

## Onde fica cada coisa

- `app/Modules/` — módulos de negócio (`Treinamento`, `Usuarios`, `Organizacao`, `Gestores`, `Auditoria`)
- `app/Domain/Acl/` — permissões e papéis
- `app/Infrastructure/` — e-mail e serviços externos
- `resources/js/Pages/` — páginas React por módulo; componentes em `resources/js/components/` (atoms, molecules, organisms)
- `services/python-api/` — FastAPI que processa os CSVs de importação
- `.docker/` — Dockerfiles, Caddy, scripts de entrada e docker-compose (dev, prod e Azure)

## Observações

- As rotas de importação de CSV precisam vir antes de `Route::resource('usuarios')`, senão o parâmetro
  `{usuario}` captura `csv-import`.
- Em produção, os segredos (APP_KEY, senha do banco, JWT) vêm do HashiCorp Vault; em desenvolvimento, do `.env`.
- O Tailwind é a versão 4: a configuração fica em `resources/css/app.css`.
