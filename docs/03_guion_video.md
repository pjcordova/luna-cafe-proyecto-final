# Guion de Video de Demostración — Luna Café (Máx. 5 minutos)

**Duración objetivo:** 4:45 – 5:00 minutos
**Formato:** Grabación de pantalla con narración en vivo, sustentada por los 4 integrantes del grupo.
**Reparto:** Integrante 1, Integrante 2, Integrante 3 e Integrante 4 (reemplazar por los nombres reales del grupo `2` / `Aaron Antonio Gavancho Chipana (U22202210), Piero Jose Cordova Cerna (U21317697), Miguel Angel Alanya Tineo (U23256981), Andrei Kendrick Yair Bernaola Sandoval (U20302959)`). Cada uno narra una sección distinta para asegurar participación equitativa.

---

## Escena 1: Introducción y Arquitectura (0:00 – 0:35)
- **Narrador:** Integrante 1
- **Pantalla:** Diapositiva inicial o `README.md` y vista rápida de la estructura de carpetas en VS Code.
- **Narración:**
  > "Hola, somos el equipo de Luna Café. Presentamos nuestro prototipo web para resolver los problemas de registro manual de pedidos, control de inventario y falta de visibilidad comercial en una cafetería. La solución integra Python, Streamlit, SQLite, un asistente de inteligencia artificial, Pytest, Docker, GitHub Actions y despliegue continuo en Render."

## Escena 2: Dashboard Administrativo en Tiempo Real (0:35 – 1:10)
- **Narrador:** Integrante 2
- **Pantalla:** Pestaña `📊 Dashboard` en `http://localhost:8501`.
- **Acciones:** Mostrar los 4 KPIs superiores (Ventas Totales, Pedidos Registrados, Ticket Promedio, Productos con Stock Bajo), las alertas activas, el gráfico de tendencia diaria, el top de productos más vendidos y la tabla de inventario.
- **Narración:**
  > "En el Dashboard vemos indicadores calculados directamente desde SQLite: ventas acumuladas, pedidos, ticket promedio y alertas activas. También observamos los productos de mayor rotación y el estado de cada ítem del inventario."

## Escena 3: Registro de Pedido, Caja y Automatización de Inventario (1:10 – 2:10)
- **Narrador:** Integrante 2
- **Pantalla:** Pestañas `🧾 Gestión de Pedidos` y `💰 Caja`.
- **Acciones:**
  1. Seleccionar un producto (ej. *Croissant de Mantequilla* o *Cappuccino Clásico*), agregar cantidad y mostrar el cálculo automático del subtotal y total.
  2. Intentar o explicar la validación de stock insuficiente.
  3. Confirmar el pedido y mostrar el mensaje de éxito, y el arqueo de caja actualizado.
  4. Ir a `📦 Inventario y Automatización` y mostrar que el stock disminuyó automáticamente y que la alerta de stock bajo se actualizó.
  5. Mostrar la tabla del **Reporte Automatizado de Reposición** y descargar el reporte `.md` o `.csv` manual.
- **Narración:**
  > "Al registrar un pedido, el sistema valida que exista stock suficiente, calcula el total automáticamente y ejecuta una transacción atómica en SQLite: guarda el pedido, descuenta el inventario, actualiza la caja del turno y dispara la verificación automática de alertas. Como vemos en Inventario, el stock bajó al instante y el reporte de reposición ya sugiere las unidades a comprar."

## Escena 4: Automatización RPA Diaria (2:10 – 2:45)
- **Narrador:** Integrante 3
- **Pantalla:** Archivo `scripts/daily_report.py`, carpeta `reports/` con el reporte generado, y el workflow `.github/workflows/daily-report.yml` en la pestaña **Actions** de GitHub (ejecución programada o manual con `workflow_dispatch`).
- **Narración:**
  > "Además del reporte bajo demanda, implementamos un robot de software (RPA) que corre todos los días de forma automática mediante GitHub Actions. El script `daily_report.py` recopila ventas, KPIs, alertas y reposición del día, genera los archivos `.md` y `.csv` en la carpeta `reports/`, y opcionalmente los envía por correo o Telegram si se configuran las credenciales, sin intervención manual y sin fallar si estas no existen."

## Escena 5: Asistente IA con Groq y Reposición Inteligente (2:45 – 3:45)
- **Narrador:** Integrante 4
- **Pantalla:** Pestaña `🤖 Asistente IA y Reposición`, mostrando en la barra lateral el motor de IA activo (Groq).
- **Acciones:**
  1. Hacer clic en la consulta rápida *"¿Cuáles son los productos más vendidos?"* o *"¿Qué productos necesitan reposición?"*.
  2. Mostrar la respuesta estructurada en *Resultados (datos reales)* y *Recomendaciones*, y abrir brevemente el desplegable *"Ver datos reales de SQLite enviados al modelo"*.
  3. Cambiar a la pestaña *"Reposición Inteligente (Innovación)"* y generar la recomendación priorizada.
- **Narración:**
  > "Nuestro asistente usa el SDK oficial de OpenAI apuntando a Groq con el modelo abierto GPT-OSS de 120B parámetros, una capa gratuita ideal para un prototipo académico; cambiar a OpenAI solo requiere variables de entorno, sin tocar el código. Inyectamos en el prompt el contexto real de SQLite para que la IA no invente cifras y separe los datos observados de las recomendaciones. En Reposición Inteligente combinamos historial de ventas, stock actual y stock mínimo para priorizar compras. Si se agota el límite de uso del proveedor, el sistema lo informa con un mensaje claro, sin afectar los módulos operativos."

## Escena 6: Calidad, Docker, CI/CD y Despliegue en Render (3:45 – 4:40)
- **Narrador:** Integrante 1
- **Pantalla:** Terminal ejecutando `pytest -v`, `docker compose up` (o contenedor activo), pestaña **Actions** de GitHub mostrando el pipeline completo, y el panel de Render con el servicio desplegado.
- **Narración:**
  > "Validamos la calidad con 26 pruebas automatizadas en Pytest, cubriendo pedidos, descuentos, caja, alertas, el asistente de IA y el reporte diario. Toda la aplicación corre en Docker con persistencia de SQLite mediante volúmenes. Cada push a la rama principal dispara nuestro pipeline en GitHub Actions: ejecuta Pytest, construye la imagen Docker, la publica en GitHub Container Registry y finalmente dispara el despliegue automático en Render mediante un Deploy Hook. El resultado es un flujo continuo de push a producción sin pasos manuales."

## Escena 7: Cierre (4:40 – 5:00)
- **Narrador:** Integrante 4
- **Pantalla:** Diapositiva final con el demo en vivo: `https://luna-cafe-proyecto-final.onrender.com`.
- **Narración:**
  > "Luna Café demuestra cómo Python, inteligencia artificial, automatización RPA y una cultura de integración y despliegue continuo pueden resolver problemas reales de un negocio pequeño. Pueden probar la demo en vivo en el enlace que compartimos. Muchas gracias."

---

**Nota de producción:** mantener cada escena dentro del tiempo indicado durante los ensayos; si una escena se extiende, recortar la narración antes que el tiempo de pantalla de las acciones clave (confirmación de pedido, alerta de inventario, respuesta del asistente IA).
