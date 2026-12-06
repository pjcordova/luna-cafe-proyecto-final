"""Pruebas del script RPA de reporte diario (scripts/daily_report.py)."""

from __future__ import annotations

from datetime import datetime
from pathlib import Path

import pytest

from scripts import daily_report
from src.orders import create_order


@pytest.fixture()
def todays_sample_db(sample_db: Path) -> Path:
    """Reutiliza sample_db y registra un pedido con fecha de hoy."""
    create_order(
        items=[{"product_id": 1, "quantity": 2}],
        customer_name="Cliente de Prueba",
        payment_method="Efectivo",
        db_path=sample_db,
    )
    return sample_db


def test_collect_daily_report_data_includes_today_sales(todays_sample_db: Path) -> None:
    today = datetime.now().strftime("%Y-%m-%d")
    data = daily_report.collect_daily_report_data(report_date=today, db_path=todays_sample_db)

    assert data["report_date"] == today
    assert data["kpis"]["total_orders"] == 1
    assert len(data["sales_rows"]) == 1
    assert data["sales_rows"][0]["customer_name"] == "Cliente de Prueba"
    assert isinstance(data["alerts"], list)
    assert isinstance(data["restock"], list)


def test_render_markdown_and_csv(todays_sample_db: Path) -> None:
    today = datetime.now().strftime("%Y-%m-%d")
    data = daily_report.collect_daily_report_data(report_date=today, db_path=todays_sample_db)

    md_text = daily_report.render_markdown_report(data)
    assert "Reporte Diario Luna Café" in md_text
    assert "Cliente de Prueba" in md_text

    csv_text = daily_report.render_sales_csv(data)
    assert "order_id" in csv_text
    assert "Cliente de Prueba" in csv_text


def test_write_report_files_creates_md_and_csv(todays_sample_db: Path, tmp_path: Path) -> None:
    today = datetime.now().strftime("%Y-%m-%d")
    data = daily_report.collect_daily_report_data(report_date=today, db_path=todays_sample_db)
    reports_dir = tmp_path / "reports"

    paths = daily_report.write_report_files(data, reports_dir=reports_dir)

    assert paths["markdown"].exists()
    assert paths["csv"].exists()
    assert paths["markdown"].suffix == ".md"
    assert paths["csv"].suffix == ".csv"


def test_send_email_report_without_config_returns_false(todays_sample_db: Path, tmp_path: Path) -> None:
    today = datetime.now().strftime("%Y-%m-%d")
    data = daily_report.collect_daily_report_data(report_date=today, db_path=todays_sample_db)
    paths = daily_report.write_report_files(data, reports_dir=tmp_path / "reports")

    sent = daily_report.send_email_report(data, paths["markdown"], paths["csv"], smtp_config=None)

    assert sent is False


def test_send_telegram_report_without_config_returns_false(todays_sample_db: Path) -> None:
    today = datetime.now().strftime("%Y-%m-%d")
    data = daily_report.collect_daily_report_data(report_date=today, db_path=todays_sample_db)

    sent = daily_report.send_telegram_report(data, telegram_config=None)

    assert sent is False


class _FakeSMTP:
    """Doble de prueba de smtplib.SMTP que registra las llamadas realizadas."""

    sent_messages: list = []
    login_calls: list = []

    def __init__(self, host: str, port: int, timeout: float | None = None) -> None:
        self.host = host
        self.port = port
        self.started_tls = False

    def __enter__(self) -> "_FakeSMTP":
        return self

    def __exit__(self, *exc_info: object) -> bool:
        return False

    def starttls(self) -> None:
        self.started_tls = True

    def login(self, username: str, password: str) -> None:
        _FakeSMTP.login_calls.append((username, password))

    def send_message(self, message) -> None:
        _FakeSMTP.sent_messages.append(message)


def test_send_email_report_with_mocked_smtp(
    todays_sample_db: Path, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    _FakeSMTP.sent_messages = []
    _FakeSMTP.login_calls = []
    monkeypatch.setattr(daily_report.smtplib, "SMTP", _FakeSMTP)

    today = datetime.now().strftime("%Y-%m-%d")
    data = daily_report.collect_daily_report_data(report_date=today, db_path=todays_sample_db)
    paths = daily_report.write_report_files(data, reports_dir=tmp_path / "reports")

    smtp_config = {
        "host": "smtp.example.com",
        "port": 587,
        "username": "bot@example.com",
        "password": "secret",
        "from_email": "bot@example.com",
        "to_emails": ["admin@example.com"],
    }

    sent = daily_report.send_email_report(data, paths["markdown"], paths["csv"], smtp_config=smtp_config)

    assert sent is True
    assert _FakeSMTP.login_calls == [("bot@example.com", "secret")]
    assert len(_FakeSMTP.sent_messages) == 1


class _FakeTelegramResponse:
    def __enter__(self) -> "_FakeTelegramResponse":
        return self

    def __exit__(self, *exc_info: object) -> bool:
        return False

    def read(self) -> bytes:
        return b'{"ok": true}'


def test_send_telegram_report_with_mocked_urlopen(
    todays_sample_db: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    captured: dict = {}

    def fake_urlopen(request, timeout: float | None = None) -> _FakeTelegramResponse:
        captured["url"] = request.full_url
        captured["body"] = request.data
        return _FakeTelegramResponse()

    monkeypatch.setattr(daily_report.urllib.request, "urlopen", fake_urlopen)

    today = datetime.now().strftime("%Y-%m-%d")
    data = daily_report.collect_daily_report_data(report_date=today, db_path=todays_sample_db)

    sent = daily_report.send_telegram_report(
        data, telegram_config={"bot_token": "123:ABC", "chat_id": "999"}
    )

    assert sent is True
    assert "123:ABC" in captured["url"]
    assert b"999" in captured["body"]


def test_run_daily_report_without_credentials_generates_files_and_does_not_fail(
    todays_sample_db: Path, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(daily_report, "get_smtp_config", lambda: None)
    monkeypatch.setattr(daily_report, "get_telegram_config", lambda: None)

    today = datetime.now().strftime("%Y-%m-%d")
    result = daily_report.run_daily_report(
        report_date=today, db_path=todays_sample_db, reports_dir=tmp_path / "reports"
    )

    assert result["email_sent"] is False
    assert result["telegram_sent"] is False
    assert result["paths"]["markdown"].exists()
    assert result["paths"]["csv"].exists()
