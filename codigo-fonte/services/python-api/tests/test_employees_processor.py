# tests/test_employees_processor.py
"""
Testes de introdução para EmployeesProcessor.

Usam a conexão real com o banco Azure (via DATABASE_URL do ambiente).
Cada teste faz cleanup antes e depois para não deixar dados órfãos.
Não usam transação compartilhada com proc.run() para evitar deadlock de lock de linha.
"""
import io
import pytest
import pandas as pd
from sqlalchemy import text
from app.core.database import engine
from app.processors.employees_processor import EmployeesProcessor

# IDs de teste — prefixo garante que não conflitam com dados reais
TEST_IDS = [f"TEST_CSV_{i:03d}" for i in range(1, 10)]


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _make_csv(rows: list[dict]) -> io.StringIO:
    df = pd.DataFrame(rows)
    buf = io.StringIO()
    df.to_csv(buf, index=False)
    buf.seek(0)
    return buf


def _get_user(cod_pessoa: str) -> dict | None:
    with engine.connect() as conn:
        row = conn.execute(
            text("SELECT cod_pessoa, name, email, id_cargo, cod_unidade_seo FROM users WHERE cod_pessoa = :cp"),
            {"cp": cod_pessoa}
        ).fetchone()
    return dict(row._mapping) if row else None


def _delete_users(*cod_pessoas: str) -> None:
    """Remove test users with a committed statement (no shared lock)."""
    with engine.begin() as conn:
        for cp in cod_pessoas:
            conn.execute(text("DELETE FROM users WHERE cod_pessoa = :cp"), {"cp": cp})


# ─── Fixtures ─────────────────────────────────────────────────────────────────

@pytest.fixture(autouse=True)
def cleanup_test_users():
    """Garante limpeza antes e depois de cada teste."""
    _delete_users(*TEST_IDS)
    yield
    _delete_users(*TEST_IDS)


@pytest.fixture()
def proc():
    return EmployeesProcessor()


# ─── Testes ───────────────────────────────────────────────────────────────────

def test_insert_minimo(proc):
    """T1: CSV com colunas mínimas (codigo_pessoa, name, email) deve inserir 1 linha."""
    cp = "TEST_CSV_001"
    csv_buf = _make_csv([
        {"codigo_pessoa": cp, "name": "Usuário Teste CSV", "email": "test_csv_001@smc.test"}
    ])
    result = proc.run(csv_buf)

    assert result["processed"] == 1, f"Esperado 1 processado, got {result}"
    assert result["errors"] == 0

    user = _get_user(cp)
    assert user is not None, "Usuário não foi inserido no banco"
    assert user["name"] == "Usuário Teste CSV"
    assert user["id_cargo"] is None
    assert user["cod_unidade_seo"] is None


def test_cargo_lookup(proc):
    """T2: CSV com cargo existente → id_cargo deve ser resolvido pelo lookup."""
    cp = "TEST_CSV_002"

    with engine.connect() as conn:
        cargo_row = conn.execute(
            text("SELECT id, nome_cargo FROM cargos LIMIT 1")
        ).fetchone()

    if cargo_row is None:
        pytest.skip("Nenhum cargo no banco — teste ignorado")

    cargo_id, cargo_nome = int(cargo_row[0]), str(cargo_row[1])

    csv_buf = _make_csv([
        {"codigo_pessoa": cp, "name": "Teste Cargo", "email": "test_csv_002@smc.test", "cargo": cargo_nome}
    ])
    result = proc.run(csv_buf)

    assert result["errors"] == 0
    user = _get_user(cp)
    assert user is not None
    assert user["id_cargo"] == cargo_id, f"Esperado id_cargo={cargo_id}, got {user['id_cargo']}"


def test_unidade_lookup(proc):
    """T3: CSV com codigo_unidade existente → cod_unidade_seo deve ser resolvido."""
    cp = "TEST_CSV_003"

    with engine.connect() as conn:
        row = conn.execute(
            text("SELECT cod_unidade_seo FROM unidades_seo LIMIT 1")
        ).fetchone()

    if row is None:
        pytest.skip("Nenhuma unidade_seo no banco — teste ignorado")

    unidade_id = int(row[0])

    csv_buf = _make_csv([
        {
            "codigo_pessoa": cp,
            "name": "Teste Unidade",
            "email": "test_csv_003@smc.test",
            "codigo_unidade": str(unidade_id),
        }
    ])
    result = proc.run(csv_buf)

    assert result["errors"] == 0
    user = _get_user(cp)
    assert user is not None
    assert user["cod_unidade_seo"] == unidade_id, f"Esperado {unidade_id}, got {user['cod_unidade_seo']}"


def test_upsert_atualiza_existente(proc):
    """T4: cod_pessoa duplicado → UPSERT deve atualizar name sem criar duplicata."""
    cp = "TEST_CSV_004"

    # 1ª inserção
    csv_buf1 = _make_csv([
        {"codigo_pessoa": cp, "name": "Nome Original", "email": "test_csv_004@smc.test"}
    ])
    proc.run(csv_buf1)

    # 2ª inserção com mesmo cod_pessoa, nome diferente
    csv_buf2 = _make_csv([
        {"codigo_pessoa": cp, "name": "Nome Atualizado", "email": "test_csv_004@smc.test"}
    ])
    result2 = proc.run(csv_buf2)

    assert result2["errors"] == 0
    assert result2["processed"] == 1

    with engine.connect() as conn:
        count = conn.execute(
            text("SELECT COUNT(*) FROM users WHERE cod_pessoa = :cp"), {"cp": cp}
        ).scalar()
    assert count == 1, f"Esperado 1 registro, encontrado {count}"

    user = _get_user(cp)
    assert user["name"] == "Nome Atualizado"


def test_linha_invalida_sem_email(proc):
    """T5: Linha com email ausente é dropada no transform (dropna), não conta como error."""
    cp_valido   = "TEST_CSV_005"
    cp_invalido = "TEST_CSV_006"

    csv_buf = _make_csv([
        {"codigo_pessoa": cp_valido,   "name": "Válido",    "email": "test_csv_005@smc.test"},
        {"codigo_pessoa": cp_invalido, "name": "Sem Email", "email": None},
    ])
    result = proc.run(csv_buf)

    assert result["processed"] == 1
    assert result["errors"] == 0

    assert _get_user(cp_valido) is not None
    assert _get_user(cp_invalido) is None


def test_coluna_obrigatoria_faltando(proc):
    """T6: CSV sem coluna obrigatória deve levantar ValueError."""
    csv_buf = _make_csv([
        {"name": "Sem Codigo Pessoa", "email": "sem@smc.test"}
    ])
    with pytest.raises(ValueError, match="codigo_pessoa"):
        proc.run(csv_buf)
