# Estructura de Presentación Final — Luna Café

**Duración sugerida:** 8 a 10 minutos + preguntas. **Diapositivas:** 12.
**Paleta:** azul noche `#18263D` · pergamino `#E9DFC9` · oro `#B99A65` · tinta sepia `#493C36`.

---

## Diapositiva 1: Portada
- **Título:** Luna Café — Gestión Comercial, Inventario Automatizado e IA
- **Subtítulo:** Proyecto Final — Herramientas de Desarrollo Profesional TIC
- **Universidad / Curso / Docente / Grupo / Fecha:** `Universidad Tecnológica del Perú (UTP)` · `Herramientas de Desarrollo Profesional TIC` · `Javier Alonso Rengifo Gonzales` · `2` · `06 de diciembre de 2026`

## Diapositiva 2: Planteamiento del Problema
- Cafetería con gestión manual de pedidos, inventario y ventas.
- Consecuencias: errores de cálculo, quiebres de stock sin aviso previo y decisiones comerciales sin datos.

## Diapositiva 3: Objetivos del Proyecto (medibles)
- **General:** Prototipo web funcional que integre operación, automatización RPA, IA y DevOps.
- **Específicos (con indicador verificable):**
  - 100 % de pedidos descuentan stock en la misma transacción.
  - Alerta generada de forma inmediata tras cada venta.
  - Reporte de reposición generado automáticamente cada día (RPA + GitHub Actions).
  - 26 pruebas automatizadas aprobadas en CI.
  - Despliegue automático en Render tras cada push a `main`.

## Diapositiva 4: Solución Propuesta
- Flujo integrado: Pedido → Validación de Stock → Transacción SQLite → Descuento + Alerta Automática → Caja → Dashboard + Asistente IA.

## Diapositiva 5: Arquitectura y Tecnologías
- Diagrama de capas:
  - Presentación: Streamlit + Plotly
  - Lógica de Negocio: Python modular (`orders`, `inventory`, `automation`, `analytics`, `ai_assistant`)
  - Datos: SQLite con volumen persistente
  - IA: SDK openai sobre Groq (alternativa: OpenAI)
  - Calidad y DevOps: Pytest, Docker, Docker Compose, GitHub Actions, Render

## Diapositiva 6: Automatización e Innovación (RPA)
- Sincronización automática de alertas (`CRÍTICO` / `BAJO` / resuelta).
- Reporte de reposición bajo demanda y **automatización RPA diaria** (`scripts/daily_report.py` + GitHub Actions `cron`), con envío opcional por correo/Telegram.
- **Elemento diferenciador:** Sistema Inteligente de Reposición que cruza rotación histórica de ventas + stock actual + stock mínimo + análisis IA.

## Diapositiva 7: Decisión de Proveedor de IA — Groq vs. OpenAI
- Mismo SDK oficial `openai`, mismo formato `chat.completions`, mismo diseño de prompt: el único cambio es `OPENAI_BASE_URL`.
- **Groq (`openai/gpt-oss-120b`):** gratuito para este prototipo académico, latencia muy baja, 100 % compatible con el SDK de OpenAI.
- **OpenAI (`gpt-4o-mini`):** alternativa de producción, requiere tarjeta/saldo, misma integración sin cambios de código.
- Manejo explícito de error de límite de uso (*rate limit*) sin interrumpir los módulos operativos.

## Diapositiva 8: Prompt Engineering y Manejo de Errores
- Protección de `OPENAI_API_KEY` con variables de entorno (nunca expuesta en la interfaz).
- Inyección de contexto JSON real de SQLite.
- Reglas de prompt: separación estricta entre *Resultados reales* y *Recomendaciones*, cero alucinación de cifras y manejo resiliente de errores (clave faltante, rate limit, error de red).

## Diapositiva 9: Docker, Pruebas, CI/CD y Despliegue en Render
- `Dockerfile` (puerto dinámico `$PORT`) + `docker-compose.yml` con volumen `./data:/app/data`.
- Suite `pytest` (26 pruebas): pedidos, atomicidad, caja, alertas, analítica, asistente IA y reporte diario.
- Pipeline GitHub Actions: `push`/`pull_request` → `pytest -v` → `docker build` → publicación en GHCR → Deploy Hook de Render.
- Resultado: despliegue automático en producción tras cada push a `main`.

## Diapositiva 10: Demostración en Vivo y Resultados
- Resumen de pruebas aprobadas (26/26) y capturas del Dashboard / Pedidos / Caja / Inventario / Asistente IA.
- Demostración en vivo: `https://luna-cafe-proyecto-final.onrender.com`.

## Diapositiva 11: Equipo de Trabajo
- `Aaron Antonio Gavancho Chipana` — rol / módulos a cargo
- `Piero Jose Cordova Cerna` — rol / módulos a cargo
- `Miguel Angel Alanya Tineo` — rol / módulos a cargo
- `Andrei Kendrick Yair Bernaola Sandoval` — rol / módulos a cargo

## Diapositiva 12: Conclusiones y Trabajo Futuro
- Integración efectiva de operación, automatización RPA, IA y DevOps en una solución mantenible y desplegada en la nube.
- Mejoras futuras: autenticación por roles, lector de código de barras y pronóstico temporal de demanda.
