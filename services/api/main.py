import csv
import io
import os
from threading import Lock

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from starlette.exceptions import HTTPException as StarletteHTTPException

from scripts.incidents_analysis.analysis import InvalidFileError, analyze_stream
from scripts.incidents_analysis.export import export_results


app = FastAPI()
allowed_origins = [
    origin.strip()
    for origin in os.environ.get("TRACKFLOW_CORS_ORIGINS", "").split(",")
    if origin.strip() and origin.strip() != "*"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
    allow_credentials=False,
)

last_result = None
result_lock = Lock()


@app.exception_handler(RequestValidationError)
async def invalid_request_handler(request: Request, error: RequestValidationError):
    return JSONResponse(status_code=422, content={"detail": "Solicitud inválida."})


@app.exception_handler(StarletteHTTPException)
async def http_error_handler(request: Request, error: StarletteHTTPException):
    messages = {
        400: "Archivo vacío o formato CSV incorrecto.",
        404: "Recurso o resultado no disponible.",
    }
    return JSONResponse(
        status_code=error.status_code,
        content={"detail": messages.get(error.status_code, "Solicitud no disponible.")},
        headers=error.headers,
    )


@app.post("/api/incidents/analyze")
def analyze_incidents(file: UploadFile = File(...)):
    global last_result
    try:
        with io.TextIOWrapper(file.file, encoding="utf-8-sig", newline="") as source:
            summary = analyze_stream(source)
    except (csv.Error, InvalidFileError, OSError, UnicodeError):
        raise HTTPException(status_code=400) from None
    except Exception:
        return JSONResponse(status_code=500, content={"detail": "Error interno."})
    with result_lock:
        last_result = summary
    return summary


@app.get("/api/incidents/results/export")
def export_incidents():
    with result_lock:
        summary = last_result
    if summary is None:
        raise HTTPException(status_code=404)
    output = io.StringIO(newline="")
    export_results(summary, output)
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="results.csv"'},
    )