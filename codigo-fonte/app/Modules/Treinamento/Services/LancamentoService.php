<?php

namespace App\Modules\Treinamento\Services;

use App\Modules\Treinamento\DTOs\LancamentoDTO;
use App\Modules\Treinamento\Models\Lancamento;
use Illuminate\Database\Eloquent\Collection;

class LancamentoService
{
    public function listar(): Collection
    {
        return Lancamento::with('usuario')->get();
    }

    public function buscar(string $id): Lancamento
    {
        return Lancamento::findOrFail($id);
    }

    public function criar(LancamentoDTO $dto): Lancamento
    {
        return Lancamento::create([
            'usuario_id'      => $dto->usuarioId,
            'tipo'            => $dto->tipo,
            'status'          => 'PENDENTE',
            'metadados'       => $dto->metadados,
            'data_realizacao' => $dto->dataRealizacao,
        ]);
    }

    public function atualizar(string $id, LancamentoDTO $dto): Lancamento
    {
        $lancamento = $this->buscar($id);

        if ($lancamento->status !== 'PENDENTE') {
            throw new \DomainException('Apenas lançamentos PENDENTES podem ser editados.');
        }

        $lancamento->update([
            'tipo'            => $dto->tipo,
            'metadados'       => $dto->metadados,
            'data_realizacao' => $dto->dataRealizacao,
        ]);
        return $lancamento->fresh();
    }

    public function remover(string $id): void
    {
        $this->buscar($id)->delete();
    }

    public function aprovar(string $id): Lancamento
    {
        $lancamento = $this->buscar($id);

        if ($lancamento->status !== 'PENDENTE') {
            throw new \DomainException('Apenas lançamentos PENDENTES podem ser aprovados.');
        }

        $lancamento->update(['status' => 'APROVADO']);
        return $lancamento->fresh();
    }

    public function rejeitar(string $id): Lancamento
    {
        $lancamento = $this->buscar($id);

        if ($lancamento->status !== 'PENDENTE') {
            throw new \DomainException('Apenas lançamentos PENDENTES podem ser rejeitados.');
        }

        $lancamento->update(['status' => 'REJEITADO']);
        return $lancamento->fresh();
    }
}
