# Propuesta Inicial del Proyecto — Luna Café

## 1. Nombre del Proyecto
**Luna Café: Plataforma Web Inteligente para la Gestión de Pedidos, Inventario y Análisis Comercial con IA.**

## 2. Descripción de la Empresa
**Luna Café** es una cafetería de especialidad ficticia orientada al consumo urbano, con una oferta diversificada que incluye café caliente, bebidas frías, tés e infusiones y repostería artesanal. Atiende ventas presenciales de alta rotación diaria, por lo que requiere control ágil de pedidos y reposición oportuna de insumos.

## 3. Planteamiento del Problema
Actualmente, Luna Café gestiona el registro de pedidos, el control de existencias y el análisis de ventas mediante procesos manuales. Esta forma de trabajo genera:
- Riesgo de errores en el cálculo de importes y registro de órdenes.
- Desfase entre las ventas reales y el inventario disponible, provocando quiebres de stock imprevistos.
- Falta de alertas tempranas cuando un producto alcanza su umbral mínimo.
- Dificultad para consolidar indicadores de ventas e identificar productos de alta o baja rotación para tomar decisiones oportunas.

## 4. Objetivos

### Objetivo General
Desarrollar un prototipo web funcional que integre la gestión de pedidos, el control automatizado de inventario, el análisis comercial mediante inteligencia artificial, la visualización de datos y prácticas modernas de contenerización e integración continua.

### Objetivos Específicos
Cada objetivo específico se formula de modo medible, con un indicador verificable directamente en el código, la base de datos o el pipeline:

1. **Persistir la operación comercial en SQLite con integridad transaccional.**
   *Indicador:* el 100 % de los pedidos registrados descuentan el stock correspondiente dentro de la misma transacción atómica (`src/orders.py::create_order`), sin dejar inconsistencias entre `order_items` y `products` incluso ante errores (rollback automático).
2. **Automatizar la detección de quiebres de stock en tiempo real.**
   *Indicador:* toda venta o ajuste de inventario dispara `sync_inventory_alerts()` y genera o resuelve la alerta correspondiente (`BAJO`/`CRÍTICO`) en un máximo de una llamada posterior a la operación (0 pasos manuales).
3. **Automatizar la generación del reporte de reposición, de forma manual (bajo demanda) y programada (diaria).**
   *Indicador:* el reporte de reposición (`.md`/`.csv`) se genera automáticamente desde la pestaña de Inventario y, de forma no asistida, una vez al día mediante el workflow `daily-report.yml` (`schedule` + `workflow_dispatch`), sin intervención manual.
4. **Responder consultas administrativas y recomendaciones de reposición con IA basada exclusivamente en datos reales.**
   *Indicador:* el 100 % de las respuestas del asistente (SDK de `openai`, proveedor Groq) se generan a partir del contexto JSON real extraído de SQLite en el momento de la consulta (`build_business_context`), sin cifras inventadas, y con manejo explícito de errores de clave faltante y de límite de uso (*rate limit*).
5. **Garantizar calidad y reproducibilidad mediante pruebas automatizadas, contenedores y CI/CD.**
   *Indicador:* 26 pruebas automatizadas aprobadas (`pytest -v`) en cada ejecución del pipeline de GitHub Actions, construcción exitosa de la imagen Docker y despliegue automático disparado en Render tras cada `push` a la rama `main`.

## 5. Tecnologías Seleccionadas
- **Python**: Lenguaje principal de desarrollo modular y lógica de negocio.
- **Streamlit**: Framework para la interfaz web administrativa y visualización.
- **SQLite**: Base de datos ligera y embebida con soporte transaccional ACID.
- **OpenAI API (SDK oficial)**: Análisis comercial en lenguaje natural y recomendaciones inteligentes.
- **Pytest**: Pruebas unitarias y funcionales automatizadas.
- **Docker y Docker Compose**: Contenerización reproducible y persistencia mediante volúmenes.
- **GitHub Actions**: Integración continua (CI) para pruebas y construcción de imagen Docker.

## 6. Solución Propuesta
Se propone una aplicación web modular con cuatro ejes conectados sobre una única base de datos SQLite:
1. **Panel Administrativo (Dashboard)** con métricas clave y gráficos en tiempo real.
2. **Módulo de Pedidos** con validación de stock y descuento atómico de inventario.
3. **Motor de Automatización** que sincroniza alertas y construye reportes de reposición descargables.
4. **Asistente IA y Sistema de Reposición Inteligente** que combina historial de ventas, existencias actuales y stock mínimo para apoyar las decisiones del administrador.
