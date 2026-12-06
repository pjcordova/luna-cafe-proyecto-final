# ☕ Luna Café — Sistema Inteligente de Gestión Comercial e Inventario

Prototipo funcional desarrollado para la gestión integral de una cafetería moderna (**Luna Café**), integrando **Python**, **Streamlit**, **SQLite**, **SDK de OpenAI (con Groq como proveedor de IA gratuito)**, **Pytest**, **Docker / Docker Compose**, **GitHub Actions** y **despliegue continuo en Render**.

🔗 **Demo en vivo:** https://luna-cafe-proyecto-final.onrender.com

---

## 🎯 Funcionalidades Principales

1. **Dashboard Administrativo (`📊 Dashboard`)**:
   - Indicadores en tiempo real desde SQLite: Ventas Totales, Pedidos Registrados, Ticket Promedio y Productos con Stock Bajo.
   - Gráficos interactivos con Plotly: tendencia de ventas diarias, top productos más vendidos e ingresos por categoría.
   - Tabla del estado actual del inventario y panel de alertas activas.
2. **Gestión de Pedidos (`🧾 Gestión de Pedidos`)**:
   - Carrito interactivo con selección de productos, cantidades y cálculo automático de subtotales y total.
   - Validación de stock disponible y transacciones atómicas en SQLite.
   - Descuento automático de inventario al confirmar cada venta e historial con detalle de pedidos.
3. **Inventario y Automatización (`📦 Inventario y Automatización`)**:
   - Consulta, filtrado por categoría/stock bajo, reposición rápida y registro de nuevos productos.
   - **Automatización real**: tras cada venta o ajuste de stock se evalúa el inventario, se generan alertas (`BAJO` / `CRÍTICO`), se resuelven alertas previas al reponer y se genera un reporte de reposición descargable (`.md` y `.csv`).
4. **Asistente IA y Reposición Inteligente (`🤖 Asistente IA y Reposición`)**:
   - Integración mediante el **SDK oficial de `openai`** apuntando a **Groq** (`OPENAI_BASE_URL=https://api.groq.com/openai/v1`, modelo `openai/gpt-oss-120b`) como proveedor principal, gratuito para este prototipo académico. OpenAI queda disponible como alternativa configurable solo con variables de entorno.
   - La barra lateral muestra el proveedor y modelo de IA activos (detectados automáticamente), sin mostrar nunca la clave.
   - Prompt Engineering con inyección de contexto real de SQLite, diferenciando resultados observados de recomendaciones y evitando datos inventados.
   - **Sistema Inteligente de Reposición (Innovación)**: combina rotación histórica de ventas, stock actual, stock mínimo y análisis de IA para priorizar qué productos reponer.
   - Manejo seguro de errores: si la API Key no está configurada, el servicio no está disponible o el proveedor devuelve un error de límite de uso (*rate limit*), se muestra un mensaje claro sin afectar los demás módulos.
5. **Automatización RPA del reporte diario (`scripts/daily_report.py`)**:
   - Genera cada día un reporte (`.md` y `.csv`) con ventas del día, KPIs, alertas activas y reposición sugerida en `reports/`.
   - Si hay credenciales configuradas, lo envía automáticamente por correo (SMTP) y/o Telegram; sin credenciales, solo genera los archivos y lo informa por consola sin fallar.
   - Programado en GitHub Actions (`.github/workflows/daily-report.yml`) con `schedule` (cron diario) y `workflow_dispatch` manual.

---

## 📁 Estructura del Proyecto

```text
├── .github/workflows/
│   ├── ci.yml                      # Pipeline CI/CD (Pytest + Docker + GHCR + Deploy Render)
│   └── daily-report.yml            # RPA programado: reporte diario (cron + workflow_dispatch)
├── .streamlit/config.toml          # Tema visual de Luna Café
├── docs/                           # Entregables académicos
│   ├── 01_propuesta_inicial.md
│   ├── 02_informe_tecnico.md
│   ├── 03_guion_video.md
│   ├── 04_presentacion_diapositivas.md
│   └── capturas/                   # Capturas de pantalla de la aplicación
├── scripts/
│   └── daily_report.py             # RPA: reporte diario (.md/.csv) + envío SMTP/Telegram opcional
├── reports/                        # Reportes generados por el RPA (no versionado)
├── src/
│   ├── config.py                   # Variables de entorno, rutas y detección del proveedor de IA
│   ├── database.py                 # Esquema SQLite y datos semilla
│   ├── inventory.py                # Gestión de productos y existencias
│   ├── orders.py                   # Pedidos, caja (cash_sessions) y arqueo de turno
│   ├── automation.py                # Alertas automáticas y reporte de reposición
│   ├── analytics.py                # Consultas KPI y gráficos
│   └── ai_assistant.py              # SDK de OpenAI/Groq, prompts y reposición inteligente
├── tests/                          # Suite de pruebas Pytest
├── app.py                         # Interfaz web Streamlit
├── Dockerfile                     # Imagen de contenedor (puerto vía $PORT, compatible con Render)
├── docker-compose.yml             # Orquestación local con volumen persistente
├── render.yaml                    # Blueprint de despliegue en Render
├── requirements.txt               # Dependencias Python (versiones fijas)
└── .env.example                   # Plantilla de variables de entorno
```

---

## ⚙️ Instalación y Ejecución Local (Windows / Linux / macOS)

### 1. Clonar el repositorio y crear entorno virtual

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 2. Configurar variables de entorno

Copia `.env.example` como `.env` y agrega tu clave del proveedor de IA (opcional para operar pedidos/inventario, necesaria para el Asistente IA):

```powershell
Copy-Item .env.example .env
```

Contenido de `.env` (proveedor principal: **Groq**, gratuito y compatible con el SDK de OpenAI):
```env
OPENAI_API_KEY=gsk_tu_api_key_gratis_de_groq
OPENAI_MODEL=openai/gpt-oss-120b
OPENAI_BASE_URL=https://api.groq.com/openai/v1
DB_PATH=data/luna_cafe.db
```

Para usar **OpenAI** en su lugar, define `OPENAI_API_KEY` con tu clave `sk-...`, `OPENAI_MODEL=gpt-4o-mini` y deja `OPENAI_BASE_URL` vacío. Ver más alternativas comentadas en [.env.example](.env.example).

> ⚠️ **Seguridad:** Nunca subas el archivo `.env` ni credenciales reales a GitHub.

### 3. Ejecutar la aplicación

```powershell
streamlit run app.py
```

Abre en tu navegador: `http://localhost:8501`

---

## 🧪 Ejecución de Pruebas Automatizadas (Pytest)

```powershell
pytest -v
```

Las pruebas verifican registro de pedidos, cálculo de importes, descuento y rollback por stock insuficiente, apertura/cierre de caja (`cash_sessions`) y arqueo, generación/resolución automática de alertas, consultas analíticas en SQLite, manejo de prompts/errores de OpenAI o Groq (incluido el error de límite de uso) y el script RPA de reporte diario con mocks de SMTP y Telegram.

---

## 🐳 Ejecución con Docker y Docker Compose

Asegúrate de tener **Docker Desktop** iniciado y ejecuta:

```powershell
docker compose up --build
```

- La aplicación estará disponible en `http://localhost:8501`.
- La base de datos SQLite se persiste en `./data/luna_cafe.db` mediante el volumen `./data:/app/data`.
- El contenedor escucha en el puerto `$PORT` si está definido (lo usa Render en producción) o en `8501` por defecto; `docker-compose` no define `$PORT`, por lo que sigue publicando `8501:8501` sin cambios.
- Para detener el contenedor:

```powershell
docker compose down
```

---

## 🤖 Automatización RPA: Reporte Diario

`scripts/daily_report.py` genera cada día, en `reports/`, un reporte (`.md` y `.csv`) con las ventas del día, los KPIs principales, las alertas de inventario activas y el reporte de reposición sugerida.

```powershell
python -m scripts.daily_report
```

- **Sin credenciales configuradas:** solo genera los archivos y lo informa por consola; no falla.
- **Con credenciales configuradas** (ver variables en [.env.example](.env.example)): además envía el reporte por correo (SMTP) y/o por Telegram.
- Programado en `.github/workflows/daily-report.yml` mediante `schedule` (cron diario) y disponible también como `workflow_dispatch` (ejecución manual desde la pestaña Actions); los reportes generados se suben como *artifact* del workflow.
- Pruebas dedicadas en `tests/test_daily_report.py`, con mocks de `smtplib.SMTP` y de la API de Telegram.

---

## 🔄 Integración Continua y Despliegue (GitHub Actions)

El archivo `.github/workflows/ci.yml` se ejecuta automáticamente en cada `push` o `pull_request` hacia `main` o `master`:

1. Descarga el código (`actions/checkout@v4`).
2. Configura Python 3.12 (`actions/setup-python@v5`).
3. Instala dependencias desde `requirements.txt`.
4. Ejecuta `pytest -v` (si alguna prueba falla, el pipeline se detiene y reporta el error).
5. Construye la imagen Docker (`docker build -t luna-cafe:ci .`).
6. **Solo en `push` a `main`:** inicia sesión en **GitHub Container Registry (GHCR)** con el `GITHUB_TOKEN` automático del workflow.
7. **Solo en `push` a `main`:** etiqueta y publica la imagen en `ghcr.io/<usuario>/<repositorio>` (tags `latest` y el SHA del commit).
8. **Solo en `push` a `main`:** dispara el despliegue en **Render** llamando al *Deploy Hook* guardado en el secret `RENDER_DEPLOY_HOOK_URL`. Si el secret no existe, el paso se omite con un aviso y el pipeline **no falla**.

**Flujo completo:** `push a main` → `pytest` → `docker build` → imagen publicada en **GHCR** → despliegue disparado en **Render**.

---

## ☁️ Despliegue en Render

La aplicación se despliega en [Render](https://render.com) usando el `Dockerfile` existente mediante el Blueprint [`render.yaml`](render.yaml).

1. **Crear una cuenta** en [render.com](https://render.com) (se puede vincular con la cuenta de GitHub).
2. En el Dashboard, ir a **New > Blueprint** y conectar el repositorio de este proyecto (Render detecta automáticamente `render.yaml`).
3. Al crear el servicio, Render pedirá los valores de las variables marcadas como `sync: false`. Configurar el proveedor de IA **Groq** (principal en esta entrega):
   - `OPENAI_API_KEY` = `gsk_tu_api_key_gratis_de_groq`
   - `OPENAI_MODEL` = `openai/gpt-oss-120b`
   - `OPENAI_BASE_URL` = `https://api.groq.com/openai/v1`
   - (Alternativa: usar una clave y modelo de OpenAI oficial, dejando `OPENAI_BASE_URL` vacío).
4. Render construye la imagen con el `Dockerfile`, expone el servicio en `$PORT` y verifica el *health check* en `/_stcore/health`.
5. Una vez desplegado, copiar la URL pública del servicio en el placeholder `https://luna-cafe-proyecto-final.onrender.com` de este README y del informe técnico.
6. Para habilitar el despliegue automático desde GitHub Actions: en el servicio de Render ir a **Settings > Deploy Hook**, copiar la URL generada y guardarla como secret `RENDER_DEPLOY_HOOK_URL` en **GitHub > Settings > Secrets and variables > Actions** del repositorio.

> ⚠️ El plan gratuito de Render usa almacenamiento efímero: la base de datos SQLite vuelve a los datos semilla en cada despliegue o reinicio del servicio (comportamiento esperado para este prototipo académico).
