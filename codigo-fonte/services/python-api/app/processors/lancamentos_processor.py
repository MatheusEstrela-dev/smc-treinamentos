# services/python-api/app/processors/lancamentos_processor.py
import logging
import pandas as pd
from datetime import datetime, timezone

from sqlalchemy import text
from app.core.database import engine
from app.processors.base_processor import BaseProcessor

logger = logging.getLogger(__name__)

TIPOS_VALIDOS = {"CURSO", "TREINAMENTO", "MENTORIA"}


def _parse_carga_horaria(raw: str) -> float | None:
    """Accepts HH:MM or decimal string. Returns decimal hours or None on error."""
    raw = str(raw).strip()
    if ':' in raw:
        parts = raw.split(':')
        try:
            hours = int(parts[0])
            minutes = int(parts[1])
            return round(hours + minutes / 60, 2)
        except (ValueError, IndexError):
            return None
    try:
        return float(raw)
    except ValueError:
        return None


def _parse_data(raw: str) -> str | None:
    """Accepts YYYY-MM-DD or DD/MM/YYYY. Returns YYYY-MM-DD string or None on error."""
    raw = str(raw).strip()
    for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%d-%m-%Y'):
        try:
            return datetime.strptime(raw, fmt).strftime('%Y-%m-%d')
        except ValueError:
            continue
    return None


class LancamentosProcessor(BaseProcessor):
    required_columns = ["cod_pessoa", "subcategoria", "tipo", "carga_horaria", "data_realizacao"]

    def transform(self, chunk: pd.DataFrame) -> pd.DataFrame:
        chunk.columns = [c.strip().lower().replace(' ', '_') for c in chunk.columns]

        for col in chunk.columns:
            if chunk[col].dtype == object:
                chunk[col] = chunk[col].str.strip()

        # Uppercase tipo for case-insensitive match
        if 'tipo' in chunk.columns:
            chunk['tipo'] = chunk['tipo'].str.upper()

        return chunk

    def insert_chunk(self, chunk: pd.DataFrame) -> tuple[int, int]:
        processed = errors = 0
        now = datetime.now(timezone.utc)

        with engine.begin() as conn:
            for _, row in chunk.iterrows():
                try:
                    with conn.begin_nested():  # SAVEPOINT per row
                        cod_pessoa = str(row.get('cod_pessoa', '') or '').strip()
                        subcategoria_nome = str(row.get('subcategoria', '') or '').strip()
                        tipo = str(row.get('tipo', '') or '').strip().upper()
                        carga_raw = row.get('carga_horaria', '')
                        data_raw = row.get('data_realizacao', '')
                        nome_curso = row.get('nome_curso', None)
                        categoria_nome = row.get('categoria', None)

                        # ── Validar tipo ──────────────────────────────────────
                        if tipo not in TIPOS_VALIDOS:
                            raise ValueError(f"Tipo inválido: '{tipo}'. Use: {TIPOS_VALIDOS}")

                        # ── Resolver usuario_id via cod_pessoa ────────────────
                        user_result = conn.execute(
                            text("SELECT id FROM users WHERE cod_pessoa = :cp LIMIT 1"),
                            {"cp": cod_pessoa}
                        ).fetchone()
                        if not user_result:
                            raise ValueError(f"cod_pessoa '{cod_pessoa}' não encontrado em users")
                        usuario_id = int(user_result[0])

                        # ── Resolver id_subcategoria ──────────────────────────
                        if pd.notna(categoria_nome) and str(categoria_nome).strip() not in ('', 'nan'):
                            sub_result = conn.execute(
                                text("""
                                    SELECT s.id FROM subcategorias s
                                    JOIN categorias c ON c.id = s.id_categoria
                                    WHERE s.nome_subcategoria = :sub
                                      AND c.nome_categoria = :cat
                                    LIMIT 1
                                """),
                                {"sub": subcategoria_nome, "cat": str(categoria_nome).strip()}
                            ).fetchone()
                        else:
                            sub_result = conn.execute(
                                text("SELECT id FROM subcategorias WHERE nome_subcategoria = :sub LIMIT 1"),
                                {"sub": subcategoria_nome}
                            ).fetchone()

                        if not sub_result:
                            raise ValueError(f"Subcategoria '{subcategoria_nome}' não encontrada")
                        id_subcategoria = int(sub_result[0])

                        # ── Parse carga_horaria ───────────────────────────────
                        carga_horaria = _parse_carga_horaria(str(carga_raw))
                        if carga_horaria is None:
                            raise ValueError(f"carga_horaria inválida: '{carga_raw}'")

                        # ── Parse data_realizacao ─────────────────────────────
                        data_realizacao = _parse_data(str(data_raw))
                        if data_realizacao is None:
                            raise ValueError(f"data_realizacao inválida: '{data_raw}'")

                        # ── Observacao (nome_curso opcional) ──────────────────
                        observacao = None
                        if pd.notna(nome_curso) and str(nome_curso).strip() not in ('', 'nan'):
                            observacao = str(nome_curso).strip()

                        # ── INSERT lancamento ─────────────────────────────────
                        conn.execute(text("""
                            INSERT INTO lancamentos
                                (cod_pessoa, usuario_id, id_subcategoria, carga_horaria,
                                 tipo, status, data_realizacao, observacao,
                                 created_at, updated_at)
                            VALUES
                                (:cod_pessoa, :usuario_id, :id_subcategoria, :carga_horaria,
                                 :tipo, 'PENDENTE', :data_realizacao, :observacao,
                                 :now, :now)
                        """), {
                            "cod_pessoa":      cod_pessoa,
                            "usuario_id":      usuario_id,
                            "id_subcategoria": id_subcategoria,
                            "carga_horaria":   carga_horaria,
                            "tipo":            tipo,
                            "data_realizacao": data_realizacao,
                            "observacao":      observacao,
                            "now":             now,
                        })
                        processed += 1

                except Exception as e:
                    errors += 1
                    logger.warning(
                        f"Erro ao inserir lançamento (cod_pessoa={row.get('cod_pessoa')}): {e}"
                    )

        return processed, errors
