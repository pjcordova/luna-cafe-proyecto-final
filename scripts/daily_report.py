"""
Script RPA de reporte diario de Luna Café.

Genera cada día un reporte en Markdown y CSV con las ventas del día, los KPIs
principales, las alertas de inventario activas y el reporte de reposición
sugerido. Si existen variables de entorno de SMTP y/o Telegram configuradas,
envía el reporte por esos canales; si no existen, solo genera los archivos en
`reports/`, lo informa por consola y no falla.

Uso:
    python -m scripts.daily_report
    python -m scripts.daily_report --date 2026-12-05
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import smtplib
import sys
import urllib.request
from datetime import datetime
from email.message import EmailMessage
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from src.analytics import get_dashboard_kpis, get_sales_report_rows  # noqa: E402
from src.automation import (  # noqa: E402
    generate_restock_report,
    get_active_alerts,
    sync_inventory_alerts,
)
from src.config import get_smtp_config, get_telegram_config  # noqa: E402
from src.database import init_db  # noqa: E402

REPORTS_DIR = BASE_DIR / "reports"


def collect_daily_report_data(
    report_date: str | None = None,
    db_path: Path | str | None = None,
) -> dict[str, Any]:
    """Recopila en tiempo real los datos del día desde SQLite."""
    report_date = report_date or datetime.now().strftime("%Y-%m-%d")
    sync_inventory_alerts(db_path=db_path)

    return {
        "report_date": report_date,
        "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "kpis": get_dashboard_kpis(start_date=report_date, end_date=report_date, db_path=db_path),
        "sales_rows": get_sales_report_rows(
            start_date=report_date, end_date=report_date, db_path=db_path
        ),
        "alerts": get_active_alerts(db_path=db_path),
        "restock": generate_restock_report(db_path=db_path),
    }


def render_markdown_report(data: dict[str, Any]) -> str:
    """Formatea el reporte diario completo en Markdown."""
    kpis = data["kpis"]
    lines = [
        f"# Reporte Diario Luna Café — {data['report_date']}",
        f"**Generado:** {data['generated_at']}",
        "",
        "## Indicadores del día",
        f"- Ventas totales: S/ {kpis['total_sales']:,.2f}",
        f"- Pedidos registrados: {kpis['total_orders']}",
        f"- Ticket promedio: S/ {kpis['avg_ticket']:,.2f}",
        f"- Unidades vendidas: {kpis['total_units_sold']}",
        f"- Productos con stock bajo: {kpis['low_stock_count']}",
        f"- Alertas activas: {kpis['active_alerts_count']}",
        "",
        "## Ventas del día",
    ]

    if data["sales_rows"]:
        lines.append("| Pedido | Hora | Cliente | Pago | Estado | Total (S/) |")
        lines.append("|---:|---|---|---|---|---:|")
        for row in data["sales_rows"]:
            lines.append(
                f"| {row['order_id']} | {row['created_at']} | {row['customer_name']} | "
                f"{row['payment_method']} | {row['status']} | {row['total']:.2f} |"
            )
    else:
        lines.append("No se registraron ventas en la fecha del reporte.")

    lines += ["", "## Alertas activas de inventario"]
    if data["alerts"]:
        for alert in data["alerts"]:
            lines.append(f"- **{alert['alert_level']}** — {alert['message']}")
    else:
        lines.append("No hay alertas activas.")

    lines += ["", "## Reporte de reposición sugerida"]
    if data["restock"]:
        lines.append("| Prioridad | Producto | Stock Actual | Stock Mínimo | Reposición Sugerida |")
        lines.append("|---|---|---:|---:|---:|")
        for item in data["restock"]:
            lines.append(
                f"| {item['priority']} | {item['name']} | {item['current_stock']} {item['unit']} | "
                f"{item['min_stock']} | {item['suggested_restock_qty']} {item['unit']} |"
            )
    else:
        lines.append("No hay productos que requieran reposición.")

    return "\n".join(lines) + "\n"


def render_sales_csv(data: dict[str, Any]) -> str:
    """Genera el CSV de ventas del día."""
    buffer = io.StringIO()
    fieldnames = ["order_id", "created_at", "customer_name", "payment_method", "status", "total"]
    writer = csv.DictWriter(buffer, fieldnames=fieldnames)
    writer.writeheader()
    for row in data["sales_rows"]:
        writer.writerow({key: row[key] for key in fieldnames})
    return buffer.getvalue()


def write_report_files(
    data: dict[str, Any],
    reports_dir: Path | str | None = None,
) -> dict[str, Path]:
    """Escribe los archivos .md y .csv del reporte diario en el directorio indicado."""
    target_dir = Path(reports_dir) if reports_dir else REPORTS_DIR
    target_dir.mkdir(parents=True, exist_ok=True)

    md_path = target_dir / f"reporte_diario_{data['report_date']}.md"
    csv_path = target_dir / f"reporte_diario_{data['report_date']}.csv"

    md_path.write_text(render_markdown_report(data), encoding="utf-8")
    csv_path.write_text(render_sales_csv(data), encoding="utf-8")

    return {"markdown": md_path, "csv": csv_path}


def send_email_report(
    data: dict[str, Any],
    md_path: Path,
    csv_path: Path,
    smtp_config: dict[str, Any] | None = None,
) -> bool:
    """Envía el reporte por correo SMTP con los adjuntos. Devuelve False si no hay configuración."""
    config = smtp_config if smtp_config is not None else get_smtp_config()
    if not config:
        return False

    message = EmailMessage()
    message["Subject"] = f"Reporte Diario Luna Café — {data['report_date']}"
    message["From"] = config["from_email"]
    message["To"] = ", ".join(config["to_emails"])
    message.set_content(
        "Adjunto el reporte diario automatizado de Luna Café.\n\n"
        f"Fecha: {data['report_date']}\n"
        f"Ventas totales: S/ {data['kpis']['total_sales']:,.2f}\n"
        f"Pedidos registrados: {data['kpis']['total_orders']}\n"
        f"Alertas activas: {data['kpis']['active_alerts_count']}\n"
    )
    message.add_attachment(
        md_path.read_bytes(), maintype="text", subtype="markdown", filename=md_path.name
    )
    message.add_attachment(
        csv_path.read_bytes(), maintype="text", subtype="csv", filename=csv_path.name
    )

    with smtplib.SMTP(config["host"], config["port"], timeout=15) as server:
        server.starttls()
        server.login(config["username"], config["password"])
        server.send_message(message)
    return True


def send_telegram_report(
    data: dict[str, Any],
    telegram_config: dict[str, str] | None = None,
) -> bool:
    """Envía un resumen del reporte por Telegram. Devuelve False si no hay configuración."""
    config = telegram_config if telegram_config is not None else get_telegram_config()
    if not config:
        return False

    text = (
        f"Reporte Diario Luna Café — {data['report_date']}\n"
        f"Ventas totales: S/ {data['kpis']['total_sales']:,.2f}\n"
        f"Pedidos registrados: {data['kpis']['total_orders']}\n"
        f"Alertas activas: {data['kpis']['active_alerts_count']}\n"
        f"Productos a reponer: {len(data['restock'])}"
    )
    url = f"https://api.telegram.org/bot{config['bot_token']}/sendMessage"
    payload = json.dumps({"chat_id": config["chat_id"], "text": text}).encode("utf-8")
    request = urllib.request.Request(
        url, data=payload, headers={"Content-Type": "application/json"}, method="POST"
    )
    with urllib.request.urlopen(request, timeout=15) as response:
        response.read()
    return True


def run_daily_report(
    report_date: str | None = None,
    db_path: Path | str | None = None,
    reports_dir: Path | str | None = None,
) -> dict[str, Any]:
    """
    Orquesta el flujo RPA completo: genera los archivos y, si hay credenciales,
    envía el reporte por correo y/o Telegram. Nunca lanza excepción por fallas de envío.
    """
    init_db(db_path=db_path)
    data = collect_daily_report_data(report_date=report_date, db_path=db_path)
    paths = write_report_files(data, reports_dir=reports_dir)

    email_sent = False
    try:
        email_sent = send_email_report(data, paths["markdown"], paths["csv"])
    except Exception as exc:
        print(f"[daily_report] No se pudo enviar el correo: {exc}")

    telegram_sent = False
    try:
        telegram_sent = send_telegram_report(data)
    except Exception as exc:
        print(f"[daily_report] No se pudo enviar el mensaje de Telegram: {exc}")

    print(f"[daily_report] Reporte Markdown generado en: {paths['markdown']}")
    print(f"[daily_report] Reporte CSV generado en: {paths['csv']}")
    print(
        "[daily_report] Envío por correo: "
        + ("realizado" if email_sent else "omitido (sin configuración SMTP o con error)")
    )
    print(
        "[daily_report] Envío por Telegram: "
        + ("realizado" if telegram_sent else "omitido (sin configuración de Telegram o con error)")
    )

    return {"data": data, "paths": paths, "email_sent": email_sent, "telegram_sent": telegram_sent}


def main() -> None:
    parser = argparse.ArgumentParser(description="Genera el reporte diario automatizado de Luna Café.")
    parser.add_argument(
        "--date",
        dest="report_date",
        default=None,
        help="Fecha del reporte en formato YYYY-MM-DD. Por defecto, la fecha de hoy.",
    )
    args = parser.parse_args()
    run_daily_report(report_date=args.report_date)


if __name__ == "__main__":
    main()
