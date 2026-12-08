# SMC · Plataforma de Controle de Treinamentos

Projeto de extensão do 5º período de Análise e Desenvolvimento de Sistemas da **PUC Minas** (2026/1):
uma plataforma que centraliza o controle das horas de treinamento dos mais de 6.000 funcionários da
**Sociedade Mineira de Cultura (SMC)**, mantenedora da PUC Minas. Ela substitui planilhas manuais
espalhadas por uma base única, com indicadores para o RH e para os gestores de cada setor.

> Esta é uma **cópia pública** do repositório da equipe (privado, na organização da PUC Minas no GitHub),
> publicada para portfólio. Ficaram de fora os dados reais de funcionários, as configurações de produção
> e a documentação interna do projeto. As senhas dos seeders passaram a vir de variáveis de ambiente, e o
> CSV de exemplo traz só funcionários inventados.

## O que a plataforma faz

- Funcionários consultam o próprio histórico de treinamentos e horas.
- Gestores acompanham as horas da sua equipe e exportam o histórico.
- O RH importa a base de funcionários e os lançamentos de cursos por **CSV**, com o progresso
  aparecendo **em tempo real** na tela.
- Toda ação importante fica registrada na **auditoria** (login, logout, falhas de acesso e alterações,
  com o IP de origem).
- Três perfis de acesso: funcionário, gestor e admin.

## Arquitetura

| Serviço | Papel |
|---|---|
| **Laravel** (FrankenPHP + Octane) | Backend e regras de negócio |
| **React + Inertia.js** (SSR com Bun) | Interface, renderizada no servidor |
| **PostgreSQL 17** | Banco de dados |
| **DragonflyDB** | Cache e fila (compatível com Redis) |
| **FastAPI** (Python) | Processamento dos CSVs de importação |
| **Laravel Reverb** | WebSockets para o progresso da importação |
| **HashiCorp Vault** | Segredos (chaves, senhas do banco, JWT) |

- **Backend em módulos** (DDD dentro do Laravel): `Treinamento`, `Usuarios`, `Organizacao`, `Gestores`
  e `Auditoria`, cada um com controllers, DTOs, eventos, jobs, models, requests e services.
- **Autenticação** com JWT em cookie HttpOnly e papéis com Spatie Permission.
- **Importação de CSV:** o Laravel recebe o arquivo, um job chama o serviço em FastAPI, e o progresso
  volta para a tela pelo Reverb.
- **Deploy:** imagens Docker publicadas no Azure Container Registry e rodando no Azure App Service
  (multi-contêiner), com uploads no Azure Blob Storage. O workflow de CI/CD está em
  [`docs/ci/deploy-azure.yml`](docs/ci/deploy-azure.yml), só como referência.

## Como rodar

Tudo roda em Docker, com o [`just`](https://github.com/casey/just) como atalho de comandos.
Veja o passo a passo em [`codigo-fonte/README.md`](codigo-fonte/README.md).

```bash
cd codigo-fonte
cp .env.example .env
just up        # sobe todos os serviços
just migrate   # cria as tabelas
just seed      # admin, perfis, categorias e os funcionários de exemplo
```

## Equipe

- Arthur Isidorio
- Gabriel Brasil
- Gabriel Nakazato
- Matheus Costa
- [Matheus Estrela](https://matheusestrela.dev)
- Yuji Ohasi

**Orientador:** José Wilson da Costa

### O que eu fiz (Matheus Estrela)

- CI/CD com GitHub Actions até o Azure (Container Registry e App Service multi-contêiner), com o
  Laravel rodando em Octane e FrankenPHP em produção.
- Módulo de auditoria: login, logout e falhas de acesso registrados por eventos, com o IP real do cliente.
- Importação de lançamentos de cursos por CSV e uploads no Azure Blob Storage.
- Redefinição de senha por e-mail (Resend), exclusão de usuários em lote e o login resistente a
  queda do cache.
