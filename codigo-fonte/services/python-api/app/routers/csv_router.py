# services/python-api/app/routers/csv_router.py
import io
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.processors.employees_processor import EmployeesProcessor
from app.processors.lancamentos_processor import LancamentosProcessor
from app.schemas.csv_schemas import CsvProcessResponse

router = APIRouter(prefix="/csv", tags=["csv"])

PROCESSORS = {
    "employees":   EmployeesProcessor,
    "lancamentos": LancamentosProcessor,
}


@router.post("/process", response_model=CsvProcessResponse)
async def process_csv(
    file: UploadFile = File(...),
    target_table: str = Form(...),
    import_id: int = Form(...),
):
    if target_table not in PROCESSORS:
        raise HTTPException(
            status_code=400,
            detail=f"Tabela '{target_table}' não suportada. Use: {list(PROCESSORS.keys())}"
        )

    contents = await file.read()
    ProcessorClass = PROCESSORS[target_table]
    processor = ProcessorClass()

    try:
        result = processor.run(io.BytesIO(contents))
        return CsvProcessResponse(
            status="done",
            import_id=import_id,
            **result,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
