<?php

declare(strict_types=1);

namespace App\Domain\Acl;

/**
 * Núcleo declarativo do sistema ACL da plataforma SMC.
 *
 * Este arquivo é a fonte da verdade para todas as permissões do sistema.
 * Ele define:
 *   1. Constantes de permissão (strings canônicas usadas pelo Spatie)
 *   2. A matriz role→permissões (quem pode fazer o quê)
 *   3. Helpers de escopo (o que cada role enxerga)
 *
 * COMO USAR:
 *   - Seeder: `PermissionSeeder` lê `Permission::matrix()` para criar no banco
 *   - Gates/Policies: referenciam as constantes (ex: Permission::LANCAMENTO_CREATE)
 *   - Middleware: usa `$user->can(Permission::DASHBOARD_VIEW_GLOBAL)` etc.
 *   - Frontend (Inertia): passa permissões via `HandleInertiaRequests` shared data
 *
 * ESCOPO DE VISIBILIDADE (extraído de USUARIOS.unidades_seo_id no DDL):
 *   - Admin    → sem filtro, acesso cross-empresa
 *   - Gestor   → filtrado por unidades_seo_id do próprio usuário
 *   - Funcionário → filtrado por usuario_id (apenas os próprios registros)
 */
final class Permission
{
    // =========================================================================
    // MÓDULO: USUÁRIOS  (RF-006)
    // =========================================================================

    /** Listar todos os usuários — acesso global */
    public const USUARIO_VIEW_ANY  = 'usuarios.viewAny';

    /** Listar usuários da própria unidade SEO */
    public const USUARIO_VIEW_UNIT = 'usuarios.viewUnit';

    /** Criar novo usuário */
    public const USUARIO_CREATE    = 'usuarios.create';

    /** Editar dados de um usuário */
    public const USUARIO_UPDATE    = 'usuarios.update';

    /** Excluir/desativar um usuário */
    public const USUARIO_DELETE    = 'usuarios.delete';

    // =========================================================================
    // MÓDULO: UNIDADES SEO  (RF-006)
    // =========================================================================

    /** Listar todas as unidades */
    public const UNIDADE_VIEW_ANY  = 'unidades.viewAny';

    /** Criar unidade */
    public const UNIDADE_CREATE    = 'unidades.create';

    /** Editar unidade */
    public const UNIDADE_UPDATE    = 'unidades.update';

    /** Excluir unidade */
    public const UNIDADE_DELETE    = 'unidades.delete';

    // =========================================================================
    // MÓDULO: EMPRESAS  (Organizacao)
    // =========================================================================

    /** Listar todas as empresas */
    public const EMPRESA_VIEW_ANY = 'empresas.viewAny';

    /** Criar empresa */
    public const EMPRESA_CREATE   = 'empresas.create';

    /** Editar empresa */
    public const EMPRESA_UPDATE   = 'empresas.update';

    /** Excluir empresa */
    public const EMPRESA_DELETE   = 'empresas.delete';

    // =========================================================================
    // MÓDULO: LANÇAMENTOS  (RF-004, RF-011)
    // Tabela: LANCAMENTOS (status: PENDENTE|APROVADO|REJEITADO)
    // =========================================================================

    /** Listar todos os lançamentos (global) */
    public const LANCAMENTO_VIEW_ANY  = 'lancamentos.viewAny';

    /** Listar lançamentos da própria unidade SEO */
    public const LANCAMENTO_VIEW_UNIT = 'lancamentos.viewUnit';

    /** Visualizar apenas os próprios lançamentos */
    public const LANCAMENTO_VIEW_OWN  = 'lancamentos.viewOwn';

    /** Registrar novo lançamento (curso/treinamento/mentoria) */
    public const LANCAMENTO_CREATE    = 'lancamentos.create';

    /** Editar lançamento (apenas PENDENTE) */
    public const LANCAMENTO_UPDATE    = 'lancamentos.update';

    /** Excluir lançamento */
    public const LANCAMENTO_DELETE    = 'lancamentos.delete';

    /** Aprovar lançamento (PENDENTE → APROVADO) */
    public const LANCAMENTO_APPROVE   = 'lancamentos.approve';

    /** Rejeitar lançamento (PENDENTE → REJEITADO) */
    public const LANCAMENTO_REJECT    = 'lancamentos.reject';

    // =========================================================================
    // MÓDULO: CERTIFICADOS / COMPROVANTES  (RF-011)
    // Armazenados em LANCAMENTOS.metadados (JSONB)
    // =========================================================================

    /** Anexar comprovante ao próprio lançamento */
    public const CERTIFICADO_UPLOAD   = 'certificados.upload';

    /** Visualizar comprovante de qualquer usuário */
    public const CERTIFICADO_VIEW_ANY = 'certificados.viewAny';

    /** Validar/rejeitar comprovante enviado */
    public const CERTIFICADO_VALIDATE = 'certificados.validate';

    // =========================================================================
    // MÓDULO: DASHBOARD  (RF-005)
    // =========================================================================

    /** Dashboard global — todos os setores e unidades */
    public const DASHBOARD_VIEW_GLOBAL = 'dashboard.viewGlobal';

    /** Dashboard da própria unidade SEO */
    public const DASHBOARD_VIEW_UNIT   = 'dashboard.viewUnit';

    // =========================================================================
    // MÓDULO: RELATÓRIOS  (RF-009, RF-007)
    // =========================================================================

    /** Análise geral com filtros por período e unidade (RF-007) */
    public const RELATORIO_VIEW_GLOBAL  = 'relatorios.viewGlobal';

    /** Análise restrita à própria unidade */
    public const RELATORIO_VIEW_UNIT    = 'relatorios.viewUnit';

    /** Exportar relatório em PDF */
    public const RELATORIO_EXPORT_PDF   = 'relatorios.exportPdf';

    /** Exportar relatório em Excel */
    public const RELATORIO_EXPORT_EXCEL = 'relatorios.exportExcel';

    // =========================================================================
    // MÓDULO: IMPORTAÇÃO DE PLANILHAS  (RF-003)
    // =========================================================================

    /** Importar planilha Excel de carga de dados */
    public const IMPORTACAO_EXECUTE = 'importacao.execute';

    // =========================================================================
    // MÓDULO: AUDITORIA  (RNF-001 — LGPD)
    // Tabela: AUDITORIA_LOG (particionado por empresa_id)
    // =========================================================================

    /** Acessar log de auditoria global */
    public const AUDITORIA_VIEW = 'auditoria.view';

    // =========================================================================
    // MÓDULO: CONFIGURAÇÕES DO SISTEMA
    // Tabela: EMPRESAS.configs_polimorficas (JSONB)
    // =========================================================================

    /** Gerenciar configurações da empresa/tenant */
    public const CONFIG_MANAGE = 'config.manage';

    // =========================================================================
    // ESCOPOS DE VISIBILIDADE
    // Retornados por scopeFor() e usados pelas Policies para o WHERE clause.
    // Sempre referenciar essas constantes — nunca strings literais.
    // =========================================================================

    /** Sem restrição — acesso cross-empresa/unidade */
    public const SCOPE_GLOBAL = 'global';

    /** Filtrado por unidades_seo_id do usuário autenticado */
    public const SCOPE_UNIT   = 'unit';

    /** Filtrado por usuario_id do usuário autenticado */
    public const SCOPE_OWN    = 'own';

    // =========================================================================
    // MATRIZ ACL: role → permissões
    // Fonte da verdade para PermissionSeeder e para testes de integração.
    // =========================================================================

    /**
     * Retorna a matriz completa de permissões por role.
     *
     * Estrutura:
     *   Role::ADMIN => [Permission::X, Permission::Y, ...]
     *
     * Regras de escopo (NÃO substituem as permissões — são aplicadas nas Policies):
     *   - admin     → sem restrição de unidade/empresa
     *   - gestor    → WHERE unidades_seo_id = $user->unidades_seo_id
     *   - funcionario → WHERE usuario_id = $user->id
     *
     * @return array<string, string[]>
     */
    public static function matrix(): array
    {
        return [

            // -----------------------------------------------------------------
            // ADMIN (Master) — nivel_hierarquico = 1
            // Gerencia toda a aplicação, indicadores globais, sem restrições
            // -----------------------------------------------------------------
            Role::ADMIN => [
                // Usuários
                self::USUARIO_VIEW_ANY,
                self::USUARIO_VIEW_UNIT,
                self::USUARIO_CREATE,
                self::USUARIO_UPDATE,
                self::USUARIO_DELETE,

                // Unidades
                self::UNIDADE_VIEW_ANY,
                self::UNIDADE_CREATE,
                self::UNIDADE_UPDATE,
                self::UNIDADE_DELETE,

                // Empresas
                self::EMPRESA_VIEW_ANY,
                self::EMPRESA_CREATE,
                self::EMPRESA_UPDATE,
                self::EMPRESA_DELETE,

                // Lançamentos
                self::LANCAMENTO_VIEW_ANY,
                self::LANCAMENTO_VIEW_UNIT,
                self::LANCAMENTO_VIEW_OWN,
                self::LANCAMENTO_CREATE,
                self::LANCAMENTO_UPDATE,
                self::LANCAMENTO_DELETE,
                self::LANCAMENTO_APPROVE,
                self::LANCAMENTO_REJECT,

                // Certificados
                self::CERTIFICADO_UPLOAD,
                self::CERTIFICADO_VIEW_ANY,
                self::CERTIFICADO_VALIDATE,

                // Dashboard
                self::DASHBOARD_VIEW_GLOBAL,
                self::DASHBOARD_VIEW_UNIT,

                // Relatórios
                self::RELATORIO_VIEW_GLOBAL,
                self::RELATORIO_VIEW_UNIT,
                self::RELATORIO_EXPORT_PDF,
                self::RELATORIO_EXPORT_EXCEL,

                // Importação
                self::IMPORTACAO_EXECUTE,

                // Auditoria
                self::AUDITORIA_VIEW,

                // Configurações
                self::CONFIG_MANAGE,
            ],

            // -----------------------------------------------------------------
            // GESTOR — nivel_hierarquico = 2
            // Escopo: unidades_seo_id do próprio usuário
            // Visualiza indicadores, gerencia usuários e lança da sua área
            // -----------------------------------------------------------------
            Role::GESTOR => [
                // Usuários (apenas da sua unidade)
                self::USUARIO_VIEW_UNIT,
                self::USUARIO_CREATE,
                self::USUARIO_UPDATE,

                // Lançamentos (apenas da sua unidade)
                self::LANCAMENTO_VIEW_UNIT,
                self::LANCAMENTO_VIEW_OWN,
                self::LANCAMENTO_CREATE,
                self::LANCAMENTO_UPDATE,
                self::LANCAMENTO_APPROVE,
                self::LANCAMENTO_REJECT,

                // Certificados
                self::CERTIFICADO_VIEW_ANY,
                self::CERTIFICADO_VALIDATE,

                // Dashboard (apenas da sua unidade)
                self::DASHBOARD_VIEW_UNIT,

                // Relatórios (apenas da sua unidade)
                self::RELATORIO_VIEW_UNIT,
                self::RELATORIO_EXPORT_PDF,
                self::RELATORIO_EXPORT_EXCEL,
            ],

            // -----------------------------------------------------------------
            // FUNCIONÁRIO — nivel_hierarquico = 3
            // Escopo: apenas os próprios lançamentos (usuario_id = $user->id)
            // Cadastra cursos e envia certificados para validação
            // -----------------------------------------------------------------
            Role::FUNCIONARIO => [
                // Lançamentos (apenas os próprios)
                self::LANCAMENTO_VIEW_OWN,
                self::LANCAMENTO_CREATE,
                self::LANCAMENTO_UPDATE,

                // Certificados (apenas os próprios)
                self::CERTIFICADO_UPLOAD,
            ],
        ];
    }

    /**
     * Retorna todas as strings de permissão únicas definidas no sistema.
     *
     * @return string[]
     */
    public static function all(): array
    {
        return array_unique(array_merge(...array_values(self::matrix())));
    }

    /**
     * Verifica se um role possui uma permissão específica.
     * Útil para testes unitários sem precisar do banco.
     */
    public static function roleHas(string $role, string $permission): bool
    {
        return in_array($permission, self::matrix()[$role] ?? [], true);
    }

    /**
     * Retorna o tipo de escopo esperado para um role.
     *
     * Usado pelas Policies para decidir qual cláusula WHERE aplicar.
     * Use as constantes SCOPE_* para referenciar os valores retornados:
     *   Permission::SCOPE_GLOBAL → sem restrição
     *   Permission::SCOPE_UNIT   → WHERE unidades_seo_id = $user->unidades_seo_id
     *   Permission::SCOPE_OWN    → WHERE usuario_id = $user->id
     *
     * Nota: NÃO expor este valor no Inertia shared props — o frontend
     * deve tomar decisões de renderização com base em `permissions[]`,
     * não no escopo backend.
     */
    public static function scopeFor(string $role): string
    {
        return match ($role) {
            Role::ADMIN       => self::SCOPE_GLOBAL,
            Role::GESTOR      => self::SCOPE_UNIT,
            Role::FUNCIONARIO => self::SCOPE_OWN,
            default           => self::SCOPE_OWN,
        };
    }
}
