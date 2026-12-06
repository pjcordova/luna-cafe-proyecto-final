# Informe Técnico Final — Proyecto Luna Café

**Repositorio:** [ENLACE_REPOSITORIO] · **Demo en vivo (Render):** [ENLACE_DEMO]

## 1. Introducción y Planteamiento del Problema
**Luna Café** es una cafetería ficticia enfocada en bebidas de especialidad y repostería artesanal. En su operación diaria enfrentaba procesos manuales para el registro de pedidos, la actualización de existencias, el arqueo de caja y el análisis de ventas. Esto generaba:
- Errores de cálculo en órdenes con múltiples productos.
- Desfases entre ventas reales y stock disponible, ocasionando quiebres de inventario.
- Ausencia de alertas tempranas cuando un insumo o producto alcanzaba su stock mínimo.
- Falta de métricas consolidadas para identificar productos de alta o baja rotación y planificar reposiciones.
- Reportes de reposición elaborados manualmente, sin periodicidad garantizada.

Para resolver esta problemática se diseñó e implementó un prototipo web funcional en Python que integra operación comercial (pedidos, inventario y caja), automatización de procesos (RPA), inteligencia artificial generativa, contenedorización, integración continua y despliegue automático en la nube — cubriendo tres de los ejes temáticos del curso: **automatización de procesos**, **pipelines CI/CD con contenedores** y **uso de IA generativa con Prompt Engineering**.

---

## 2. Objetivos

### Objetivo General
Desarrollar un prototipo web funcional para Luna Café que integre la gestión de pedidos y caja, el control automatizado de inventario, la automatización de reportes (RPA), la visualización de indicadores y el análisis comercial con inteligencia artificial, empaquetado con Docker, validado mediante CI y desplegado automáticamente en Render.

### Objetivos Específicos, Medibles y Vinculados a la Solución

| # | Objetivo específico | Indicador verificable |
|---|---|---|
| 1 | Persistir pedidos, inventario y caja en **SQLite** con integridad transaccional. | El 100 % de los pedidos descuentan stock en la misma transacción atómica (`create_order`); ante stock insuficiente, el rollback revierte el 100 % de los cambios (`InsufficientStockError`). |
| 2 | Detectar automáticamente quiebres de stock sin intervención manual. | Cada venta o ajuste de stock dispara `sync_inventory_alerts()`; la alerta (`BAJO`/`CRÍTICO`) queda activa o resuelta de forma inmediata (0 pasos manuales, 0 retraso perceptible). |
| 3 | Generar el reporte de reposición de forma manual y programada (diaria). | Reporte (`.md`/`.csv`) disponible bajo demanda en la UI y generado automáticamente una vez al día por `scripts/daily_report.py` vía GitHub Actions (`schedule` + `workflow_dispatch`). |
| 4 | Responder consultas administrativas y recomendaciones de reposición con IA basada solo en datos reales. | El 100 % de las respuestas usan el contexto JSON real de SQLite inyectado en el prompt (`build_business_context`); manejo explícito de clave faltante y de error de límite de uso (*rate limit*) del proveedor Groq/OpenAI. |
| 5 | Garantizar calidad, reproducibilidad y despliegue continuo. | 26 pruebas automatizadas aprobadas (`pytest -v`) en CI; imagen Docker construida y publicada en GHCR; despliegue disparado automáticamente en Render tras cada `push` a `main`. |

---

## 3. Tecnologías Seleccionadas y Justificación

| Tecnología | Rol en la solución | Justificación |
|---|---|---|
| **Python 3.11+** | Lenguaje principal | Ecosistema maduro para datos, automatización e integración con APIs de IA. |
| **Streamlit + Plotly** | Interfaz web y dashboard | Permite construir paneles administrativos interactivos y tablas dinámicas en Python puro sin complejidad innecesaria. |
| **SQLite** | Base de datos relacional | Motor embebido, ligero, sin servidor externo y con transacciones ACID ideales para el prototipo. |
| **SDK `openai` + Groq** | Inteligencia artificial | Mismo SDK y formato `chat.completions` que OpenAI, apuntando a un endpoint compatible y gratuito (ver justificación detallada abajo). |
| **Pytest** | Pruebas automatizadas | Sintaxis limpia y fixtures aislados (`tmp_path`) para validar lógica de negocio y consultas SQLite. |
| **Docker y Docker Compose** | Contenedorización | Garantiza ejecución reproducible en cualquier entorno y persistencia de SQLite mediante volúmenes. |
| **GitHub Actions** | Integración Continua y Despliegue (CI/CD) | Automatiza pruebas, construcción de la imagen Docker, publicación en GHCR y disparo del despliegue en Render. |
| **Render (Blueprint `render.yaml`)** | Despliegue en la nube | Despliega directamente el `Dockerfile` existente sin reescribir infraestructura, con health check y variables gestionadas de forma segura (`sync: false`). |

### Uso de Groq mediante la API compatible con OpenAI

Esta entrega usa **Groq** (`https://api.groq.com/openai/v1`, modelo `llama-3.3-70b-versatile`) como proveedor de IA generativa principal. La integración se realiza con el **mismo SDK oficial `openai`**, el **mismo formato de llamada** (`client.chat.completions.create(...)`) y el **mismo diseño de prompts** (`SYSTEM_PROMPT` / `RESTOCK_SYSTEM_PROMPT` en `src/ai_assistant.py`) que se usarían con OpenAI: el único cambio es el valor de `OPENAI_BASE_URL`. Esto permite:
- Ejecutar el prototipo académico **sin costo**, evitando depender de una tarjeta de crédito o cuota de pago para la sustentación y las pruebas.
- Mantener el código 100 % reutilizable: cambiar a OpenAI oficial (o a otro proveedor compatible, como Ollama local) solo requiere ajustar variables de entorno, sin tocar una sola línea de `src/ai_assistant.py`.
- Conservar la misma calidad de ingeniería de prompts (separación estricta entre datos reales y recomendaciones, prohibición de cifras inventadas).

**Tabla comparativa (orientativa, según documentación pública de cada proveedor):**

| Criterio | OpenAI (`gpt-4o-mini`) | Groq (`llama-3.3-70b-versatile`) |
|---|---|---|
| Costo para este prototipo | De pago (requiere saldo/tarjeta) | Gratuito (capa gratuita para desarrollo) |
| Compatibilidad con el SDK `openai` | Nativa (proveedor original) | Total, vía `OPENAI_BASE_URL` compatible |
| Latencia típica percibida | Estándar, variable según carga | Muy baja (motor de inferencia LPU optimizado para velocidad) |
| Calidad de respuesta para el caso de uso | Alta | Alta (modelo de 70B parámetros, suficiente para el análisis administrativo propuesto) |
| Recomendado para | Producción con presupuesto asignado | Prototipos académicos, demos y entornos sin costo |

> Nota: esta tabla resume criterios generales de cada proveedor y no corresponde a una medición propia de benchmarking; se presenta como referencia orientativa para justificar la decisión de arquitectura.

### Manejo de errores del proveedor de IA
`src/ai_assistant.py::_call_openai` distingue tres escenarios sin interrumpir el resto de la aplicación:
1. **Clave no configurada:** mensaje claro indicando cómo definir `OPENAI_API_KEY` u `OPENAI_BASE_URL`.
2. **Límite de uso excedido (`openai.RateLimitError`, HTTP 429):** mensaje específico que identifica el proveedor activo (Groq u OpenAI) y sugiere reintentar o revisar la cuota.
3. **Cualquier otro error de conexión/API:** mensaje genérico con el tipo de excepción, sin exponer datos sensibles.

---

## 4. Arquitectura de la Solución

La aplicación sigue una arquitectura modular por capas que separa la presentación, la lógica de negocio, la persistencia y los servicios externos:

![Diagrama de arquitectura de Luna Café](diagramas/diagrama_1_arquitectura.png)

Fuente editable (Mermaid):

```mermaid
flowchart TD
    UI["Interfaz Web (app.py - Streamlit + Plotly)"]
    ORD["Pedidos y Caja (src/orders.py)"]
    INV["Gestión de Inventario (src/inventory.py)"]
    AUT["Automatización y Alertas (src/automation.py)"]
    ANA["Analítica KPI (src/analytics.py)"]
    AI["Asistente IA y Reposición Inteligente (src/ai_assistant.py)"]
    DB[("Base de Datos SQLite (src/database.py)")]
    OAI["Groq (principal) / OpenAI (alternativa) — SDK openai"]

    UI --> ORD
    UI --> INV
    UI --> AUT
    UI --> ANA
    UI --> AI

    ORD --> DB
    ORD --> AUT
    INV --> DB
    INV --> AUT
    AUT --> DB
    ANA --> DB
    AI --> ANA
    AI --> AUT
    AI --> INV
    AI --> DB
    AI --> OAI
```

Adicionalmente, el flujo de **integración continua y despliegue** y el **flujo de automatización RPA diaria** se documentan en los siguientes diagramas:

![Pipeline CI/CD](diagramas/diagrama_2_cicd.png)

![Flujo RPA diario](diagramas/diagrama_3_rpa.png)

---

## 5. Desarrollo de los Componentes

- **`src/config.py`**: Carga variables de entorno (`OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_BASE_URL`, `DB_PATH`, credenciales SMTP/Telegram) usando `python-dotenv`, evitando credenciales embebidas en el código. Incluye `get_ai_provider_label()`, que detecta el proveedor activo (Groq/OpenAI/personalizado) a partir de `OPENAI_BASE_URL` sin exponer la clave.
- **`src/database.py`**: Define el esquema relacional (`products`, `orders`, `order_items`, `inventory_alerts`, `cash_sessions`) con claves foráneas habilitadas (`PRAGMA foreign_keys = ON`) y carga un catálogo realista de 12 productos y 14 pedidos iniciales cuando la base está vacía.
- **`src/inventory.py`**: Implementa listado con filtros, consulta por ID, registro de nuevos productos, edición de productos existentes, ajuste absoluto de stock y reposición incremental.
- **`src/orders.py`**: Consolida ítems duplicados en un pedido, calcula subtotales y totales, valida que exista stock suficiente y ejecuta el registro de la orden junto con el descuento de inventario dentro de una única transacción atómica en SQLite. Si algún producto no tiene stock suficiente, lanza `InsufficientStockError` y revierte toda la operación. Permite anular pedidos (restaurando el stock) y gestiona el **módulo de caja** (`cash_sessions`): apertura de turno con fondo inicial, cálculo en tiempo real del arqueo por método de pago (efectivo, tarjeta, Yape/Plin) y cierre de turno registrando el efectivo contado frente al esperado.
- **`src/analytics.py`**: Calcula KPIs en tiempo real (ventas totales, pedidos registrados, ticket promedio, productos con stock bajo), ventas diarias, ingresos por categoría, top productos más vendidos, productos de menor movimiento y clientes frecuentes.
- **`src/automation.py`**: Sincroniza alertas de inventario y genera el reporte de reposición (ver sección 6).
- **`src/ai_assistant.py`**: Integra el SDK `openai` apuntando a Groq (o, alternativamente, a OpenAI) para consultas administrativas y recomendaciones de reposición (ver sección 6).
- **`app.py`**: Integra los módulos anteriores en 4 secciones navegables: *Dashboard*, *Gestión de Pedidos* (con caja), *Inventario y Automatización* y *Asistente IA y Reposición*. La barra lateral muestra, además de los KPIs y alertas, el proveedor y modelo de IA activos.
- **`scripts/daily_report.py`**: Script de automatización RPA que genera el reporte diario y, opcionalmente, lo envía por correo/Telegram (ver sección 6).
- **`render.yaml`**: Blueprint de despliegue en Render que define el servicio web, el health check y las variables de entorno del proveedor de IA.

---

## 6. Implementación de Automatización, RPA e Inteligencia Artificial

### Automatización de Alertas (`src/automation.py`)
Cada vez que se confirma un pedido (`create_order`) o se modifica el stock (`update_product_stock`, `restock_product`), se ejecuta automáticamente `sync_inventory_alerts()`:
1. Evalúa todos los productos en SQLite frente a su `min_stock`.
2. Crea o actualiza alertas activas en `inventory_alerts` con nivel `CRÍTICO` (stock = 0) o `BAJO` (stock <= mínimo).
3. Resuelve automáticamente las alertas (`is_active = 0`, registrando `resolved_at`) cuando el producto es repuesto por encima del mínimo.
4. Genera el **Reporte Automatizado de Reposición** (`generate_restock_report`) exportable en Markdown y CSV, bajo demanda desde la interfaz.

### Automatización RPA del Reporte Diario (`scripts/daily_report.py`)
Para reforzar el eje de **automatización de procesos (RPA)**, se implementó un script independiente que:
1. Recopila en tiempo real los KPIs del día, las ventas del día, las alertas activas y el reporte de reposición.
2. Genera dos archivos en `reports/`: `reporte_diario_<fecha>.md` y `reporte_diario_<fecha>.csv`.
3. Si existen variables de entorno configuradas, **envía el reporte por correo (SMTP)** y/o **por Telegram** (bot propio); si no existen, solo genera los archivos, lo informa por consola y **no falla**.
4. Se programa mediante `.github/workflows/daily-report.yml` con `schedule` (cron diario) y `workflow_dispatch` (ejecución manual), subiendo los reportes generados como *artifact* del workflow.
5. Cuenta con 8 pruebas dedicadas (`tests/test_daily_report.py`) que simulan (`monkeypatch`) `smtplib.SMTP` y la API HTTP de Telegram, validando el envío exitoso, el caso sin configuración y que el flujo nunca lanza una excepción no controlada.

### Inteligencia Artificial, Prompt Engineering e Innovación (`src/ai_assistant.py`)
- **Contexto real**: `build_business_context()` consulta SQLite en tiempo real e inyecta KPIs, top vendidos, menor movimiento, ventas por categoría, alertas activas e inventario completo en formato JSON dentro del prompt.
- **Diseño del prompt**: El `SYSTEM_PROMPT` exige responder únicamente con los datos del JSON, prohíbe inventar cifras y obliga a separar la salida en **Resultados (datos reales de SQLite)** y **Recomendaciones**.
- **Proveedor configurable**: Groq como principal (gratuito) y OpenAI como alternativa, seleccionables solo mediante variables de entorno (`OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_BASE_URL`). La barra lateral de la aplicación muestra el proveedor y modelo activos detectados automáticamente, sin mostrar nunca la clave.
- **Manejo de fallos**: si `OPENAI_API_KEY` no está definida, si ocurre un error de red/API, o si el proveedor responde con un error de **límite de uso (rate limit)**, `_call_openai()` devuelve un mensaje claro y específico sin interrumpir el resto del sistema (ver evidencia en la captura de la sección 10).
- **Innovación (Reposición Inteligente)**: `generate_smart_restock_recommendations()` combina historial de ventas (`total_sold`), stock actual, stock mínimo y análisis de IA para priorizar qué productos reponer primero y justificar la cantidad sugerida.

---

## 7. Implementación de Docker, CI/CD y Despliegue en Render

- **`Dockerfile`**: Basado en `python:3.12-slim`, instala `requirements.txt` (versiones fijas), copia `src/`, `.streamlit/` y `app.py`, expone el puerto `8501` e incluye `HEALTHCHECK` sobre `/_stcore/health`. El comando de arranque usa `${PORT:-8501}`, de modo que respeta la variable `$PORT` que asigna Render en producción y conserva el valor por defecto `8501` en ejecución local y en `docker-compose`.
- **`docker-compose.yml`**: Levanta el servicio `luna-cafe` mapeando `8501:8501`, configurando variables de entorno (Groq como proveedor por defecto) y montando el volumen `./data:/app/data` para persistir la base de datos SQLite entre reinicios.
- **GitHub Actions (`.github/workflows/ci.yml`)**: Se activa en `push` y `pull_request` sobre `main` y `master`:
  1. Descarga el código e instala dependencias.
  2. Ejecuta `pytest -v` (si alguna prueba falla, el pipeline se detiene).
  3. Construye la imagen Docker (`docker build -t luna-cafe:ci .`).
  4. **Solo en `push` a `main`:** inicia sesión en GHCR, etiqueta y publica la imagen (`:latest` y `:<sha>`) usando el `GITHUB_TOKEN` automático.
  5. **Solo en `push` a `main`:** dispara el despliegue en Render mediante el *Deploy Hook* guardado en el secret `RENDER_DEPLOY_HOOK_URL`; si el secret no existe, el paso se omite con un aviso, sin fallar el pipeline.
- **`.github/workflows/daily-report.yml`**: Ejecuta `scripts/daily_report.py` según un cron diario y bajo demanda (`workflow_dispatch`), subiendo los reportes como *artifact*.
- **`render.yaml`**: Blueprint que despliega el servicio web `luna-cafe` a partir del `Dockerfile` existente, con health check en `/_stcore/health` y las variables `OPENAI_API_KEY`, `OPENAI_MODEL` y `OPENAI_BASE_URL` marcadas como `sync: false` (configuradas manualmente en el dashboard de Render, nunca en el repositorio).

**Flujo completo de despliegue:** `push a main` → `pytest` → `docker build` → imagen publicada en **GHCR** → despliegue disparado en **Render**.

---

## 8. Resultados Esperados y Resultados Obtenidos

| Aspecto | Resultado Esperado | Resultado Obtenido |
|---|---|---|
| Operación de pedidos, inventario y caja | Registro con cálculo automático, descuento de stock y arqueo de caja | Implementado con transacciones atómicas, validación de stock insuficiente y módulo `cash_sessions` con apertura/cierre de turno. |
| Automatización de alertas | Alertas y reportes actualizados tras cada venta | Implementado con sincronización automática de `inventory_alerts` y exportación `.md`/`.csv` bajo demanda. |
| Automatización RPA diaria | Reporte generado y enviado sin intervención manual | Implementado con `scripts/daily_report.py` + `daily-report.yml` (cron + manual); envío opcional por SMTP/Telegram sin fallar sin credenciales. |
| IA y Prompt Engineering | Consultas administrativas y reposición inteligente sin alucinaciones | Implementado con SDK `openai` sobre Groq, contexto JSON real de SQLite y manejo explícito de clave faltante y de límite de uso. |
| Pruebas automatizadas | Cobertura de lógica crítica y flujos de usuario | **26 de 26 pruebas aprobadas** con `pytest -v` (incluye pedidos, caja, automatización, IA, RPA y flujos de interfaz `AppTest`). |
| CI/CD y despliegue | Pipeline que construye, publica y despliega automáticamente | Implementado: GitHub Actions construye la imagen, la publica en GHCR y dispara el despliegue en Render tras cada push a `main`. |
| Aplicación web | Arranque estable de Streamlit | Verificado localmente y en contenedor Docker con respuesta `200 ok` en `/_stcore/health`. |

---

## 9. Pruebas Realizadas

Ejecución real mediante `pytest -v` sobre bases de datos SQLite temporales aisladas (`tmp_path`), cliente OpenAI/Groq simulado y mocks de SMTP/Telegram para pruebas deterministas:

- `tests/test_orders_and_inventory.py` (6): `test_calculate_order_total`, `test_create_order_and_deduct_inventory`, `test_create_order_insufficient_stock_rolls_back`, `test_restock_product_increases_stock`, `test_cancel_order_restores_stock_and_cash_register_flow`, `test_update_product_details` — **PASSED**
- `tests/test_automation_and_analytics.py` (3): `test_alerts_generated_and_resolved_automatically`, `test_restock_report_and_markdown`, `test_database_seed_and_analytics_queries` — **PASSED**
- `tests/test_ai_assistant.py` (5): `test_prompt_includes_real_sqlite_data`, `test_ask_admin_assistant_with_mock_client`, `test_ask_admin_assistant_handles_missing_api_key`, `test_ask_admin_assistant_handles_rate_limit_error`, `test_smart_restock_recommendations` — **PASSED**
- `tests/test_daily_report.py` (8): `test_collect_daily_report_data_includes_today_sales`, `test_render_markdown_and_csv`, `test_write_report_files_creates_md_and_csv`, `test_send_email_report_without_config_returns_false`, `test_send_telegram_report_without_config_returns_false`, `test_send_email_report_with_mocked_smtp`, `test_send_telegram_report_with_mocked_urlopen`, `test_run_daily_report_without_credentials_generates_files_and_does_not_fail` — **PASSED**
- `tests/test_user_flows_ui.py` (4, pruebas de usuario sobre Streamlit `AppTest`): `test_user_flow_dashboard`, `test_user_flow_create_order_from_ui`, `test_user_flow_inventory_and_automation`, `test_user_flow_ai_assistant_graceful_without_key` — **PASSED**

**Resumen:** `26 passed` (ver captura en la sección 10). La ejecución se repite automáticamente en cada `push`/`pull_request` mediante GitHub Actions.

---

## 10. Capturas de Pantalla y Evidencias

> Capturas tomadas sobre la aplicación en ejecución (`streamlit run app.py`), sin una clave de API real configurada. Antes de la sustentación final, **reemplazar las capturas 7 y 8** (Asistente IA) por respuestas reales obtenidas con una API Key de Groq válida; el resto de las capturas no requiere cambios.

1. **Dashboard administrativo** — KPIs, alertas activas, tendencia de ventas e inventario.
   ![Dashboard](capturas/01_dashboard.jpg)
2. **Gestión de Pedidos — carrito con productos** antes de confirmar.
   ![Carrito de pedidos](capturas/02_pedidos_carrito.jpg)
3. **Gestión de Pedidos — pedido confirmado**, con descuento automático de inventario.
   ![Pedido confirmado](capturas/03_pedido_confirmado.jpg)
4. **Caja** — turno abierto con arqueo en tiempo real por método de pago.
   ![Caja](capturas/04_caja.jpg)
5. **Inventario y Automatización — alertas activas** y tabla de inventario con estado.
   ![Alertas de inventario](capturas/05_inventario_alertas.jpg)
6. **Inventario y Automatización — reporte de reposición** generado automáticamente.
   ![Reporte de reposición](capturas/06_reporte_reposicion.jpg)
7. **Asistente IA — pestaña de consultas administrativas** *(captura con manejo de error por falta de clave real; reemplazar por una respuesta real de Groq)*.
   ![Asistente IA - consultas](capturas/07_asistente_ia_consultas.jpg)
8. **Asistente IA — pestaña de reposición inteligente** *(captura con manejo de error por falta de clave real; reemplazar por una respuesta real de Groq)*.
   ![Asistente IA - reposición inteligente](capturas/08_asistente_ia_reposicion.jpg)
9. **Salida de `pytest -v`** — 26 pruebas aprobadas.
   ![pytest -v](capturas/09_pytest_v.jpg)

Pendiente de incorporar antes de la entrega final: captura de **GitHub Actions** (workflow `Luna Café CI` en verde) y captura del **servicio desplegado en Render** — ambas requieren el repositorio ya publicado en GitHub y el servicio ya desplegado (ver "Pasos manuales pendientes").

---

## 11. Análisis del Impacto

> Los valores de esta sección son **estimaciones/simulaciones** con fines ilustrativos para el prototipo académico, no datos de un negocio real.

### Impacto Operativo
- **Eliminación de errores de cálculo manual**: el 100 % de los pedidos se calculan y descuentan de forma atómica, eliminando el riesgo de descoordinación entre lo vendido y el stock registrado.
- **Tiempo de detección de quiebres de stock**: de un proceso manual (revisión periódica, potencialmente horas o días de retraso) a una verificación **inmediata** tras cada venta.
- **Generación del reporte de reposición**: de un proceso manual y esporádico a una generación **automática diaria** (RPA) más la posibilidad de generarlo bajo demanda.

### Impacto Económico (estimado/simulado)
| Indicador simulado | Antes (proceso manual) | Después (con Luna Café) |
|---|---|---|
| Horas semanales dedicadas a reportes de inventario (estimado) | ~3 a 5 horas/semana | ~0 horas/semana (automatizado) |
| Quiebres de stock no detectados a tiempo (estimado) | Frecuentes (sin alerta temprana) | Mínimos (alerta inmediata tras cada venta) |
| Costo de infraestructura de IA (este prototipo) | — | S/ 0 (Groq, capa gratuita) |
| Costo de hosting (este prototipo) | — | S/ 0 (Render, plan gratuito) |

### Impacto en la Toma de Decisiones
- El **Dashboard** permite al administrador identificar en segundos los productos de mayor y menor rotación, sin procesar manualmente hojas de cálculo.
- El **Asistente IA** reduce el tiempo de análisis de "¿qué productos reponer y en qué cantidad?" a una sola consulta en lenguaje natural, con respuestas basadas exclusivamente en datos reales (sin cifras inventadas).
- El **reporte diario automatizado** garantiza que la información de reposición llegue de forma consistente (por correo/Telegram) sin depender de que alguien recuerde generarla manualmente.

---

## 12. Objetivo vs. Indicador vs. Resultado Obtenido

| Objetivo específico | Indicador verificable | Resultado obtenido |
|---|---|---|
| Persistir pedidos, inventario y caja con integridad transaccional | 100 % de pedidos descuentan stock en la misma transacción; rollback ante stock insuficiente | **Cumplido.** Validado por `test_create_order_and_deduct_inventory` y `test_create_order_insufficient_stock_rolls_back`. |
| Detectar automáticamente quiebres de stock | Alerta activa/resuelta de forma inmediata tras cada venta o ajuste | **Cumplido.** Validado por `test_alerts_generated_and_resolved_automatically`. |
| Generar el reporte de reposición de forma manual y programada | Reporte bajo demanda en la UI + generación diaria automática vía GitHub Actions | **Cumplido.** UI verificada manualmente (captura 6); automatización verificada por `tests/test_daily_report.py` (8 pruebas). |
| Responder con IA basada solo en datos reales, con manejo de errores | 100 % de respuestas desde contexto JSON real; manejo de clave faltante y de rate limit | **Cumplido.** Validado por `tests/test_ai_assistant.py` (5 pruebas) y evidenciado en capturas 7–8. |
| Garantizar calidad, reproducibilidad y despliegue continuo | Pruebas aprobadas en CI + imagen en GHCR + despliegue en Render tras push a main | **Cumplido en código y pipeline.** 26/26 pruebas aprobadas (captura 9); publicación en GHCR y despliegue en Render pendientes de verificación en vivo tras el primer push al repositorio (ver "Pasos manuales pendientes"). |

---

## 13. Conclusiones

El prototipo **Luna Café** demuestra cómo integrar de forma práctica y mantenible la gestión operativa (pedidos, inventario y caja en SQLite), la automatización de alertas y de reportes (RPA diario), el análisis comercial con inteligencia artificial generativa (SDK `openai` sobre Groq, con OpenAI como alternativa configurable) y prácticas modernas de ingeniería de software (Pytest, Docker, GitHub Actions y despliegue continuo en Render). La arquitectura modular facilita futuras extensiones como autenticación por roles, integración con impresoras de tickets, pronóstico de demanda multi-sucursal o la incorporación de nuevos canales de notificación para el RPA diario.
