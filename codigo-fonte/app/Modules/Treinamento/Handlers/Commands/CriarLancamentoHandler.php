<?php

namespace App\Modules\Treinamento\Handlers\Commands;

use App\Modules\Treinamento\Commands\CriarLancamentoCommand;
use App\Modules\Treinamento\Models\Lancamento;

class CriarLancamentoHandler
{
    public function handle(CriarLancamentoCommand $command): Lancamento
    {
        return Lancamento::create([
            'cod_pessoa'      => $command->codPessoa,
            'usuario_id'      => (int) $command->usuarioId,
            'id_subcategoria' => (int) $command->metadados['id_subcategoria'],
            'carga_horaria'   => (float) $command->metadados['carga_horaria'],
            'observacao'      => $command->metadados['nome_curso'],
            'tipo'            => $command->tipo,
            'status'          => 'PENDENTE',
            'data_realizacao' => $command->dataRealizacao,
        ]);
    }
}