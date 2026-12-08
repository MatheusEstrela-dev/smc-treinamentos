# services/python-api/app/processors/base_processor.py
import logging
import pandas as pd
from abc import ABC, abstractmethod
from typing import IO

logger = logging.getLogger(__name__)


class BaseProcessor(ABC):
    CHUNKSIZE = 5000
    required_columns: list[str] = []  # Override in subclasses

    def validate_columns(self, df: pd.DataFrame) -> None:
        # Normaliza igual ao transform para aceitar colunas com espaços, maiúsculas ou BOM
        normalized = {c.strip().lower().replace(' ', '_').lstrip('﻿') for c in df.columns}
        missing = set(self.required_columns) - normalized
        if missing:
            raise ValueError(f"Colunas ausentes no CSV: {missing}")

    def transform(self, chunk: pd.DataFrame) -> pd.DataFrame:
        """Override for specific transformations."""
        return chunk

    @abstractmethod
    def insert_chunk(self, chunk: pd.DataFrame) -> tuple[int, int]:
        """Insert chunk into DB. Returns (processed, errors)."""
        pass

    def run(self, file_stream: IO[bytes]) -> dict:
        total = processed = errors = skipped = 0

        with pd.read_csv(
            file_stream,
            chunksize=self.CHUNKSIZE,
            encoding='utf-8-sig',  # utf-8-sig strip BOM de arquivos Excel
            sep=None,              # auto-detecta vírgula ou ponto-e-vírgula
            engine='python',
            on_bad_lines='warn',
            dtype=str,
        ) as reader:
            for i, chunk in enumerate(reader):
                if i == 0:
                    self.validate_columns(chunk)

                chunk_total = len(chunk)
                total += chunk_total

                chunk = chunk.dropna(how='all')
                skipped += chunk_total - len(chunk)

                chunk = self.transform(chunk)
                chunk_processed, chunk_errors = self.insert_chunk(chunk)
                processed += chunk_processed
                errors += chunk_errors

        return {
            "total": total,
            "processed": processed,
            "errors": errors,
            "skipped": skipped,
        }
