# services/python-api/app/processors/employees_processor.py
import logging
import secrets
import bcrypt
import pandas as pd
from datetime import datetime, timezone

from sqlalchemy import text
from app.core.database import engine
from app.processors.base_processor import BaseProcessor

logger = logging.getLogger(__name__)


def _hash_temp_password() -> str:
    """Generate temp password with bcrypt rounds=12 (aligned with Laravel BCRYPT_ROUNDS)."""
    raw = secrets.token_urlsafe(16)
    return bcrypt.hashpw(raw.encode(), bcrypt.gensalt(rounds=12)).decode()


class EmployeesProcessor(BaseProcessor):
    # CSV headers expected from the user (frontend documents: codigo_pessoa, name, email, cargo, codigo_unidade)
    required_columns = ["codigo_pessoa", "name", "email"]

    def transform(self, chunk: pd.DataFrame) -> pd.DataFrame:
        chunk.columns = [c.strip().lower().replace(' ', '_') for c in chunk.columns]
        # Use str.strip() directly (not astype(str)) so NaN stays NaN for dropna
        for col in ['codigo_pessoa', 'name', 'email']:
            if col in chunk.columns:
                chunk[col] = chunk[col].str.strip()
        if 'cargo' in chunk.columns:
            chunk['cargo'] = chunk['cargo'].str.strip()
        if 'codigo_unidade' in chunk.columns:
            chunk['codigo_unidade'] = chunk['codigo_unidade'].str.strip()

        # Rename CSV headers → Azure column names
        chunk = chunk.rename(columns={
            'codigo_pessoa': 'cod_pessoa',
            'codigo_unidade': 'cod_unidade_seo',
        })

        chunk = chunk.dropna(subset=['cod_pessoa', 'name', 'email'])
        return chunk

    def insert_chunk(self, chunk: pd.DataFrame) -> tuple[int, int]:
        processed = errors = 0
        now = datetime.now(timezone.utc)

        with engine.begin() as conn:
            for _, row in chunk.iterrows():
                try:
                    with conn.begin_nested():  # SAVEPOINT per row
                        # ── Resolve cod_unidade_seo (nullable integer FK) ──────────────
                        cod_unidade_seo = None
                        raw_unidade = row.get('cod_unidade_seo', None)
                        if pd.notna(raw_unidade) and str(raw_unidade).strip() not in ('', 'nan'):
                            try:
                                cu_int = int(str(raw_unidade).strip())
                                result = conn.execute(
                                    text("SELECT cod_unidade_seo FROM unidades_seo WHERE cod_unidade_seo = :cu LIMIT 1"),
                                    {"cu": cu_int}
                                ).fetchone()
                                if result:
                                    cod_unidade_seo = int(result[0])
                            except (ValueError, TypeError):
                                pass  # non-numeric codigo_unidade — skip lookup

                        # ── Resolve id_cargo (nullable bigint FK → cargos.id) ─────────
                        id_cargo = None
                        cargo_nome = str(row.get('cargo', '') or '').strip()
                        if cargo_nome and cargo_nome != 'nan':
                            result = conn.execute(
                                text("SELECT id FROM cargos WHERE nome_cargo = :nome LIMIT 1"),
                                {"nome": cargo_nome}
                            ).fetchone()
                            if result:
                                id_cargo = int(result[0])

                        # ── UPSERT into users ─────────────────────────────────────────
                        # perfil and situacao are omitted → DB defaults ('colaborador', 'NORMAL')
                        conn.execute(text("""
                            INSERT INTO users
                                (cod_pessoa, name, email, id_cargo, cod_unidade_seo, password, created_at, updated_at)
                            VALUES
                                (:cod_pessoa, :name, :email, :id_cargo, :cod_unidade_seo, :password, :now, :now)
                            ON CONFLICT (cod_pessoa) DO UPDATE SET
                                name            = EXCLUDED.name,
                                id_cargo        = EXCLUDED.id_cargo,
                                cod_unidade_seo = EXCLUDED.cod_unidade_seo,
                                updated_at      = :now
                        """), {
                            "cod_pessoa":      str(row['cod_pessoa']),
                            "name":            str(row['name']),
                            "email":           str(row['email']),
                            "id_cargo":        id_cargo,
                            "cod_unidade_seo": cod_unidade_seo,
                            "password":        _hash_temp_password(),
                            "now":             now,
                        })
                        processed += 1
                except Exception as e:
                    errors += 1
                    logger.warning(f"Erro ao inserir linha (cod_pessoa={row.get('cod_pessoa')}): {e}")

        return processed, errors
