# services/python-api/app/schemas/csv_schemas.py
from pydantic import BaseModel

class CsvProcessResponse(BaseModel):
    status: str
    import_id: int
    total: int
    processed: int
    errors: int
    skipped: int
