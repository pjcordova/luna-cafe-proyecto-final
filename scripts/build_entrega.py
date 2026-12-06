"""Empaqueta la entrega final del proyecto Luna Café en un único ZIP.

Uso:
    python scripts/build_entrega.py <N>

Genera PROFINAL_U5_GRUPO_<N>.zip en la raíz del proyecto con:
  01_Propuesta/        -> docs/entregables/01_propuesta_inicial.docx
  02_Informe/           -> docs/entregables/02_informe_tecnico.docx y .pdf
  03_Video/             -> README.md indicando dónde colocar el video
  04_Codigo/            -> código fuente del proyecto (sin .env, data/, reports/,
                           __pycache__, .venv, .pytest_cache, node_modules, .git)
  05_Presentacion/      -> docs/entregables/05_presentacion.pptx
"""
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
ENTREGABLES = BASE_DIR / "docs" / "entregables"

EXCLUDE_DIR_NAMES = {
    "data", "reports", "__pycache__", ".venv", ".pytest_cache",
    "node_modules", ".git", ".claude",
}
EXCLUDE_FILE_NAMES = {".env"}
EXCLUDE_FILE_SUFFIXES = {".pyc"}


def should_skip_dir(dirname: str) -> bool:
    return dirname in EXCLUDE_DIR_NAMES


def should_skip_file(path: Path) -> bool:
    if path.name in EXCLUDE_FILE_NAMES:
        return True
    if path.suffix in EXCLUDE_FILE_SUFFIXES:
        return True
    if path.name.startswith("PROFINAL_U5_GRUPO_") and path.suffix == ".zip":
        return True
    return False


def add_codigo_fuente(zf: zipfile.ZipFile, arc_prefix: str) -> None:
    for root, dirs, files in __import__("os").walk(BASE_DIR):
        root_path = Path(root)
        rel_root = root_path.relative_to(BASE_DIR)

        if rel_root.parts and rel_root.parts[0] == "docs" and len(rel_root.parts) >= 2 \
                and rel_root.parts[1] == "entregables":
            dirs[:] = []
            continue

        dirs[:] = [d for d in dirs if not should_skip_dir(d)]

        for filename in files:
            file_path = root_path / filename
            if should_skip_file(file_path):
                continue
            rel_path = file_path.relative_to(BASE_DIR)
            arcname = f"{arc_prefix}/{rel_path.as_posix()}"
            zf.write(file_path, arcname)


def main() -> int:
    if len(sys.argv) != 2:
        print("Uso: python scripts/build_entrega.py <N_GRUPO>", file=sys.stderr)
        return 1
    grupo_n = sys.argv[1]

    required = [
        ENTREGABLES / "01_propuesta_inicial.docx",
        ENTREGABLES / "02_informe_tecnico.docx",
        ENTREGABLES / "02_informe_tecnico.pdf",
        ENTREGABLES / "05_presentacion.pptx",
    ]
    missing = [str(p) for p in required if not p.exists()]
    if missing:
        print("Faltan archivos requeridos para empaquetar:", file=sys.stderr)
        for m in missing:
            print(f"  - {m}", file=sys.stderr)
        return 1

    zip_name = f"PROFINAL_U5_GRUPO_{grupo_n}.zip"
    final_zip_path = BASE_DIR / zip_name

    # Se construye en un directorio temporal FUERA del proyecto: el ZIP final
    # vive dentro de BASE_DIR, y 04_Codigo recorre ese mismo árbol, así que
    # escribirlo ahí mientras se arma causaría que el ZIP se incluyera a sí
    # mismo (crecimiento descontrolado, archivo corrupto).
    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_zip_path = Path(tmp_dir) / zip_name

        with zipfile.ZipFile(tmp_zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            zf.write(ENTREGABLES / "01_propuesta_inicial.docx", "01_Propuesta/01_propuesta_inicial.docx")

            zf.write(ENTREGABLES / "02_informe_tecnico.docx", "02_Informe/02_informe_tecnico.docx")
            zf.write(ENTREGABLES / "02_informe_tecnico.pdf", "02_Informe/02_informe_tecnico.pdf")

            video_readme = (
                "# Video de Demostración — Luna Café\n\n"
                "Coloca aquí el archivo de video de la demostración (por ejemplo, "
                "`demo_luna_cafe.mp4`), grabado siguiendo el guion de "
                "`docs/03_guion_video.md` (máx. 5 minutos, narración repartida entre "
                "los 4 integrantes del grupo).\n\n"
                "Si el video se sube a una plataforma externa (YouTube, Drive, etc.), "
                "reemplaza este archivo por un `enlace_video.txt` con el enlace "
                "correspondiente.\n"
            )
            zf.writestr("03_Video/README.md", video_readme)

            add_codigo_fuente(zf, "04_Codigo")

            zf.write(ENTREGABLES / "05_presentacion.pptx", "05_Presentacion/05_presentacion.pptx")

        _verify_no_secrets(tmp_zip_path)
        shutil.move(str(tmp_zip_path), str(final_zip_path))

    print(f"Generado: {final_zip_path}")
    return 0


def _verify_no_secrets(zip_path: Path) -> None:
    with zipfile.ZipFile(zip_path) as zf:
        names = zf.namelist()
        offenders = [n for n in names if Path(n).name == ".env"]
        if offenders:
            raise SystemExit(
                f"ERROR: el ZIP contiene archivo(s) .env, revisa exclusiones: {offenders}"
            )
        print(f"Verificación OK: {len(names)} archivos, ningún .env presente.")


if __name__ == "__main__":
    raise SystemExit(main())
