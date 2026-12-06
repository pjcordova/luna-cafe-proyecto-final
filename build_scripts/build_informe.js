const fs = require("fs");
const path = require("path");
const sizeOf = (() => {
  // Minimal PNG/JPEG size reader (no deps)
  return function getImageSize(filePath) {
    const buf = fs.readFileSync(filePath);
    if (buf.toString("ascii", 1, 4) === "PNG") {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    // JPEG: scan for SOF0/SOF2 marker
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if ([0xc0, 0xc1, 0xc2, 0xc3].includes(marker)) {
        const height = buf.readUInt16BE(i + 5);
        const width = buf.readUInt16BE(i + 7);
        return { width, height };
      }
      const len = buf.readUInt16BE(i + 2);
      i += 2 + len;
    }
    throw new Error("No se pudo leer el tamaño de " + filePath);
  };
})();

const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  Footer, PageNumber, NumberFormat, PageBreak, ImageRun,
  TableOfContents, VerticalAlign,
} = require("docx");

const ROOT = path.join(__dirname, "..");
const CAP = path.join(ROOT, "docs", "capturas");
const DIAG = path.join(ROOT, "docs", "diagramas");
const OUT = path.join(ROOT, "docs", "entregables", "02_informe_tecnico.docx");

const NAVY = "18263D";
const GOLD = "B99A65";
const INK = "493C36";
const CREAM = "F5EFE2";

function h1(text) { return new Paragraph({ text, heading: HeadingLevel.HEADING_1 }); }
function h2(text) { return new Paragraph({ text, heading: HeadingLevel.HEADING_2 }); }
function p(text, opts = {}) {
  return new Paragraph({ children: [new TextRun({ text, ...opts })], spacing: { after: 160 } });
}
function pRich(runs) {
  return new Paragraph({ children: runs, spacing: { after: 160 } });
}
function bullet(text, opts = {}) {
  return new Paragraph({ children: [new TextRun({ text, ...opts })], bullet: { level: 0 }, spacing: { after: 70 } });
}
function note(text) {
  return new Paragraph({
    children: [new TextRun({ text, italics: true, color: "706F5B", size: 19 })],
    spacing: { after: 160 },
  });
}

function cellText(text, opts = {}) {
  return new TableCell({
    width: { size: opts.width || 2000, type: WidthType.DXA },
    shading: opts.header ? { type: ShadingType.CLEAR, fill: NAVY } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: [new Paragraph({
      children: [new TextRun({
        text,
        bold: !!opts.header,
        color: opts.header ? "FFFFFF" : INK,
        size: opts.size || 19,
      })],
    })],
  });
}

function makeTable(headers, rows, colWidthsDxa) {
  const total = colWidthsDxa.reduce((a, b) => a + b, 0);
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((htext, idx) => cellText(htext, { header: true, width: colWidthsDxa[idx] })),
  });
  const bodyRows = rows.map((row) => new TableRow({
    children: row.map((celltext, idx) => cellText(celltext, { width: colWidthsDxa[idx] })),
  }));
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: colWidthsDxa,
    rows: [headerRow, ...bodyRows],
  });
}

function imageParagraph(filename, dir, caption, maxWidthPx = 560) {
  const full = path.join(dir, filename);
  const { width, height } = sizeOf(full);
  const w = maxWidthPx;
  const h = Math.round(maxWidthPx * (height / width));
  const ext = filename.toLowerCase().endsWith(".png") ? "png" : "jpg";
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      children: [new ImageRun({ type: ext, data: fs.readFileSync(full), transformation: { width: w, height: h } })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 220 },
      children: [new TextRun({ text: caption, italics: true, size: 18, color: "706F5B" })],
    }),
  ];
}

function coverLine(label, value) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
    children: [
      new TextRun({ text: `${label}: `, bold: true, color: NAVY }),
      new TextRun({ text: value, color: INK }),
    ],
  });
}

const cover = [
  new Paragraph({ text: "", spacing: { after: 600 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Universidad Tecnológica del Perú (UTP)", bold: true, size: 32, color: NAVY })],
    spacing: { after: 100 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Herramientas de Desarrollo Profesional TIC", size: 24, color: INK })],
    spacing: { after: 500 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Luna Café", bold: true, size: 56, color: NAVY })],
    spacing: { after: 80 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Informe Técnico Final", size: 30, color: GOLD, italics: true })],
    spacing: { after: 100 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({
      text: "Gestión Comercial, Inventario Automatizado (RPA) e Inteligencia Artificial",
      size: 22, color: INK,
    })],
    spacing: { after: 600 },
  }),
  coverLine("Docente", "Javier Alonso Rengifo Gonzales"),
  coverLine("Grupo", "2"),
  coverLine("Integrantes", "Aaron Antonio Gavancho Chipana (U22202210), Piero Jose Cordova Cerna (U21317697), Miguel Angel Alanya Tineo (U23256981), Andrei Kendrick Yair Bernaola Sandoval (U20302959)"),
  coverLine("Fecha", "06 de diciembre de 2026"),
  new Paragraph({ children: [new PageBreak()] }),
  h1("Índice"),
  new TableOfContents("Índice", { hyperlink: true, headingStyleRange: "1-2" }),
  new Paragraph({ children: [new PageBreak()] }),
];

const colFull3 = [2600, 3800, 3600];

const body = [
  pRich([
    new TextRun({ text: "Repositorio: ", bold: true }),
    new TextRun({ text: "https://github.com/pjcordova/luna-cafe-proyecto-final  ·  " }),
    new TextRun({ text: "Demo en vivo (Render): ", bold: true }),
    new TextRun({ text: "https://luna-cafe-proyecto-final.onrender.com" }),
  ]),

  h1("1. Introducción y Planteamiento del Problema"),
  p("Luna Café es una cafetería ficticia enfocada en bebidas de especialidad y repostería artesanal. En su operación diaria enfrentaba procesos manuales para el registro de pedidos, la actualización de existencias, el arqueo de caja y el análisis de ventas. Esto generaba:"),
  bullet("Errores de cálculo en órdenes con múltiples productos."),
  bullet("Desfases entre ventas reales y stock disponible, ocasionando quiebres de inventario."),
  bullet("Ausencia de alertas tempranas cuando un insumo alcanzaba su stock mínimo."),
  bullet("Falta de métricas consolidadas para identificar productos de alta o baja rotación."),
  bullet("Reportes de reposición elaborados manualmente, sin periodicidad garantizada."),
  p("Para resolver esta problemática se diseñó e implementó un prototipo web funcional en Python que integra operación comercial (pedidos, inventario y caja), automatización de procesos (RPA), inteligencia artificial generativa, contenedorización, integración continua y despliegue automático en la nube."),

  h1("2. Objetivos"),
  h2("Objetivo General"),
  p("Desarrollar un prototipo web funcional para Luna Café que integre la gestión de pedidos y caja, el control automatizado de inventario, la automatización de reportes (RPA), la visualización de indicadores y el análisis comercial con inteligencia artificial, empaquetado con Docker, validado mediante CI y desplegado automáticamente en Render."),
  h2("Objetivos Específicos, Medibles y Vinculados a la Solución"),
  makeTable(
    ["Objetivo específico", "Indicador verificable"],
    [
      ["Persistir pedidos, inventario y caja en SQLite con integridad transaccional.", "100 % de los pedidos descuentan stock en la misma transacción; rollback ante stock insuficiente."],
      ["Detectar automáticamente quiebres de stock.", "Cada venta/ajuste dispara sync_inventory_alerts(); alerta activa/resuelta de forma inmediata."],
      ["Generar el reporte de reposición de forma manual y programada (diaria).", "Reporte bajo demanda en la UI + generación diaria automática vía GitHub Actions."],
      ["Responder con IA basada solo en datos reales.", "100 % de respuestas desde el contexto JSON real de SQLite; manejo de clave faltante y de rate limit."],
      ["Garantizar calidad, reproducibilidad y despliegue continuo.", "26 pruebas aprobadas en CI; imagen publicada en GHCR; despliegue disparado en Render tras push a main."],
    ],
    [4800, 5000],
  ),
  new Paragraph({ text: "", spacing: { after: 200 } }),

  h1("3. Tecnologías Seleccionadas y Justificación"),
  makeTable(
    ["Tecnología", "Rol", "Justificación"],
    [
      ["Python 3.11+", "Lenguaje principal", "Ecosistema maduro para datos, automatización e integración con APIs de IA."],
      ["Streamlit + Plotly", "Interfaz web y dashboard", "Paneles administrativos interactivos en Python puro."],
      ["SQLite", "Base de datos relacional", "Motor embebido, ligero, con transacciones ACID."],
      ["SDK openai + Groq", "Inteligencia artificial", "Mismo SDK y formato chat.completions que OpenAI, endpoint gratuito compatible."],
      ["Pytest", "Pruebas automatizadas", "Fixtures aislados (tmp_path) para validar lógica de negocio."],
      ["Docker / Compose", "Contenerización", "Ejecución reproducible y persistencia de SQLite mediante volúmenes."],
      ["GitHub Actions", "CI/CD", "Pruebas, build Docker, publicación en GHCR y disparo del deploy en Render."],
      ["Render (render.yaml)", "Despliegue en la nube", "Despliega el Dockerfile existente con health check y variables seguras (sync: false)."],
    ],
    colFull3,
  ),
  new Paragraph({ text: "", spacing: { after: 200 } }),

  h2("Uso de Groq mediante la API compatible con OpenAI"),
  p("Esta entrega usa Groq (https://api.groq.com/openai/v1, modelo openai/gpt-oss-120b) como proveedor de IA generativa principal. La integración usa el mismo SDK oficial openai, el mismo formato de llamada (client.chat.completions.create) y el mismo diseño de prompts que se usarían con OpenAI: el único cambio es el valor de OPENAI_BASE_URL. Esto permite ejecutar el prototipo sin costo, mantener el código 100 % reutilizable con OpenAI (o con Ollama local) cambiando solo variables de entorno, y conservar la misma calidad de ingeniería de prompts."),
  h2("Tabla comparativa orientativa: OpenAI vs. Groq"),
  makeTable(
    ["Criterio", "OpenAI (gpt-4o-mini)", "Groq (openai/gpt-oss-120b)"],
    [
      ["Costo para este prototipo", "De pago (requiere saldo/tarjeta)", "Gratuito (capa gratuita de desarrollo)"],
      ["Compatibilidad con el SDK openai", "Nativa", "Total, vía OPENAI_BASE_URL compatible"],
      ["Latencia típica percibida", "Estándar, variable", "Muy baja (motor LPU optimizado para velocidad)"],
      ["Calidad para este caso de uso", "Alta", "Alta (modelo abierto de 120B parámetros)"],
      ["Recomendado para", "Producción con presupuesto", "Prototipos académicos y demos"],
    ],
    colFull3,
  ),
  note("Nota: tabla orientativa basada en documentación pública de cada proveedor; no corresponde a una medición propia de benchmarking."),
  h2("Manejo de errores del proveedor de IA"),
  bullet("Clave no configurada: mensaje claro indicando cómo definir OPENAI_API_KEY u OPENAI_BASE_URL."),
  bullet("Límite de uso excedido (openai.RateLimitError, HTTP 429): mensaje específico identificando el proveedor activo."),
  bullet("Cualquier otro error de conexión/API: mensaje genérico con el tipo de excepción, sin exponer datos sensibles."),

  h1("4. Arquitectura de la Solución"),
  p("La aplicación sigue una arquitectura modular por capas que separa la presentación, la lógica de negocio, la persistencia y los servicios externos:"),
  ...imageParagraph("diagrama_1_arquitectura.png", DIAG, "Figura 1. Arquitectura de la solución Luna Café."),
  p("El flujo de integración continua y despliegue, y el flujo de automatización RPA diaria, se documentan en los siguientes diagramas:"),
  ...imageParagraph("diagrama_2_cicd.png", DIAG, "Figura 2. Pipeline CI/CD (GitHub Actions)."),
  ...imageParagraph("diagrama_3_rpa.png", DIAG, "Figura 3. Flujo del RPA diario (scripts/daily_report.py)."),

  h1("5. Desarrollo de los Componentes"),
  bullet("src/config.py: variables de entorno (IA, SMTP, Telegram, DB_PATH) y detección del proveedor de IA activo sin exponer la clave."),
  bullet("src/database.py: esquema relacional (products, orders, order_items, inventory_alerts, cash_sessions) con claves foráneas y datos semilla."),
  bullet("src/inventory.py: listado con filtros, alta, edición, ajuste y reposición de productos."),
  bullet("src/orders.py: pedidos atómicos con validación de stock, anulación con restitución de stock, y módulo de caja (cash_sessions) con apertura, arqueo en tiempo real y cierre de turno."),
  bullet("src/analytics.py: KPIs en tiempo real, ventas diarias, ingresos por categoría, top productos y clientes frecuentes."),
  bullet("src/automation.py: sincronización de alertas y reporte de reposición."),
  bullet("src/ai_assistant.py: SDK openai sobre Groq/OpenAI para consultas administrativas y reposición inteligente."),
  bullet("app.py: interfaz Streamlit con 4 secciones (Dashboard, Pedidos, Inventario, Asistente IA) y proveedor de IA visible en la barra lateral."),
  bullet("scripts/daily_report.py: automatización RPA del reporte diario, con envío opcional por SMTP/Telegram."),
  bullet("render.yaml: Blueprint de despliegue en Render."),

  h1("6. Implementación de Automatización, RPA e Inteligencia Artificial"),
  h2("Automatización de Alertas (src/automation.py)"),
  p("Cada vez que se confirma un pedido o se modifica el stock, se ejecuta automáticamente sync_inventory_alerts(): evalúa todos los productos frente a su min_stock, crea/actualiza alertas (CRÍTICO/BAJO), resuelve automáticamente las alertas cuando el producto es repuesto, y permite generar el Reporte Automatizado de Reposición exportable en Markdown y CSV."),
  h2("Automatización RPA del Reporte Diario (scripts/daily_report.py)"),
  bullet("Recopila en tiempo real KPIs del día, ventas del día, alertas activas y reporte de reposición."),
  bullet("Genera reporte_diario_<fecha>.md y .csv en reports/."),
  bullet("Si existen variables de entorno configuradas, envía el reporte por correo (SMTP) y/o Telegram; sin credenciales, solo genera los archivos, lo informa por consola y no falla."),
  bullet("Programado en daily-report.yml con schedule (cron diario) y workflow_dispatch; sube los reportes como artifact."),
  bullet("8 pruebas dedicadas (tests/test_daily_report.py) con mocks de smtplib.SMTP y de la API de Telegram."),
  h2("Inteligencia Artificial, Prompt Engineering e Innovación (src/ai_assistant.py)"),
  bullet("Contexto real: build_business_context() inyecta KPIs, ventas, alertas e inventario completo en JSON dentro del prompt."),
  bullet("Diseño del prompt: exige responder solo con datos del JSON, separando Resultados y Recomendaciones."),
  bullet("Proveedor configurable: Groq (principal, gratuito) u OpenAI (alternativa), visibles en la barra lateral sin exponer la clave."),
  bullet("Manejo de fallos: clave faltante, error de red/API o límite de uso (rate limit), sin interrumpir el resto del sistema."),
  bullet("Innovación: generate_smart_restock_recommendations() combina rotación de ventas, stock actual y mínimo para priorizar reposición."),

  h1("7. Implementación de Docker, CI/CD y Despliegue en Render"),
  bullet("Dockerfile: python:3.12-slim, HEALTHCHECK sobre /_stcore/health, puerto vía ${PORT:-8501} (compatible con Render y con docker-compose sin cambios)."),
  bullet("docker-compose.yml: servicio luna-cafe con volumen ./data:/app/data y Groq como proveedor por defecto."),
  bullet("ci.yml: pytest -v → docker build → (solo en push a main) login y publicación en GHCR (:latest y :sha) → disparo del Deploy Hook de Render (RENDER_DEPLOY_HOOK_URL); si el secret no existe, el paso se omite sin fallar el pipeline."),
  bullet("daily-report.yml: ejecuta el RPA diario con schedule + workflow_dispatch, subiendo los reportes como artifact."),
  bullet("render.yaml: Blueprint que despliega el servicio web a partir del Dockerfile, con health check y variables de IA marcadas sync: false."),
  p("Flujo completo de despliegue: push a main → pytest → docker build → imagen publicada en GHCR → despliegue disparado en Render.", { bold: true }),

  h1("8. Resultados Esperados y Resultados Obtenidos"),
  makeTable(
    ["Aspecto", "Resultado Esperado", "Resultado Obtenido"],
    [
      ["Pedidos, inventario y caja", "Cálculo automático, descuento de stock y arqueo", "Transacciones atómicas + módulo cash_sessions."],
      ["Automatización de alertas", "Alertas y reportes actualizados tras cada venta", "Sincronización automática de inventory_alerts + exportación .md/.csv."],
      ["Automatización RPA diaria", "Reporte generado y enviado sin intervención manual", "scripts/daily_report.py + daily-report.yml (cron + manual); no falla sin credenciales."],
      ["IA y Prompt Engineering", "Consultas y reposición inteligente sin alucinaciones", "SDK openai sobre Groq + contexto JSON real + manejo de errores."],
      ["Pruebas automatizadas", "Cobertura de lógica crítica y flujos de usuario", "26 de 26 pruebas aprobadas con pytest -v."],
      ["CI/CD y despliegue", "Pipeline que construye, publica y despliega", "GitHub Actions publica en GHCR y dispara el deploy en Render tras push a main."],
    ],
    colFull3,
  ),

  h1("9. Pruebas Realizadas"),
  p("Ejecución mediante pytest -v sobre bases de datos SQLite temporales aisladas (tmp_path), cliente OpenAI/Groq simulado y mocks de SMTP/Telegram:"),
  bullet("tests/test_orders_and_inventory.py (6 pruebas): pedidos, descuento, rollback, reposición, anulación con caja, edición de productos."),
  bullet("tests/test_automation_and_analytics.py (3 pruebas): alertas automáticas, reporte de reposición, consultas analíticas."),
  bullet("tests/test_ai_assistant.py (5 pruebas): contexto real, respuesta simulada, clave faltante, límite de uso (rate limit), reposición inteligente."),
  bullet("tests/test_daily_report.py (8 pruebas): recolección de datos, generación de archivos, envío simulado por SMTP y Telegram, ejecución sin credenciales."),
  bullet("tests/test_user_flows_ui.py (4 pruebas): flujos de usuario sobre Streamlit AppTest."),
  p("Resumen: 26 passed (ver captura en la sección 10). La ejecución se repite automáticamente en cada push/pull_request mediante GitHub Actions.", { bold: true }),

  h1("10. Capturas de Pantalla y Evidencias"),
  note("Las capturas 7 y 8 (Asistente IA) muestran respuestas reales obtenidas con una API Key de Groq válida, usando el modelo openai/gpt-oss-120b."),
  ...imageParagraph("01_dashboard.jpg", CAP, "Figura 4. Dashboard administrativo."),
  ...imageParagraph("02_pedidos_carrito.jpg", CAP, "Figura 5. Gestión de Pedidos — carrito con productos."),
  ...imageParagraph("03_pedido_confirmado.jpg", CAP, "Figura 6. Gestión de Pedidos — pedido confirmado."),
  ...imageParagraph("04_caja.jpg", CAP, "Figura 7. Caja — arqueo en tiempo real."),
  ...imageParagraph("05_inventario_alertas.jpg", CAP, "Figura 8. Inventario — alertas activas."),
  ...imageParagraph("06_reporte_reposicion.jpg", CAP, "Figura 9. Inventario — reporte de reposición."),
  ...imageParagraph("07_asistente_ia_consultas.jpg", CAP, "Figura 10. Asistente IA — consultas administrativas, con respuesta real de Groq (modelo openai/gpt-oss-120b) separando resultados reales y recomendaciones."),
  ...imageParagraph("08_asistente_ia_reposicion.jpg", CAP, "Figura 11. Asistente IA — reposición inteligente, con diagnóstico real generado por IA."),
  ...imageParagraph("09_pytest_v.jpg", CAP, "Figura 12. Salida de pytest -v — 26 pruebas aprobadas."),
  ...imageParagraph("10_github_actions_ci.jpg", CAP, "Figura 13. Pipeline de GitHub Actions — pytest, build de Docker, publicación en GHCR y disparo del despliegue en Render, en verde."),
  ...imageParagraph("11_render_desplegado.jpg", CAP, "Figura 14. Servicio desplegado en Render — estado Live y despliegue automático tras cada push a main."),

  h1("11. Análisis del Impacto"),
  note("Los valores de esta sección son estimaciones/simulaciones con fines ilustrativos para el prototipo académico, no datos de un negocio real."),
  h2("Impacto Operativo"),
  bullet("Eliminación de errores de cálculo manual: el 100 % de los pedidos se calculan y descuentan de forma atómica."),
  bullet("Tiempo de detección de quiebres de stock: de un proceso manual a una verificación inmediata tras cada venta."),
  bullet("Generación del reporte de reposición: de un proceso manual y esporádico a una generación automática diaria (RPA)."),
  h2("Impacto Económico (estimado/simulado)"),
  makeTable(
    ["Indicador simulado", "Antes (manual)", "Después (Luna Café)"],
    [
      ["Horas semanales en reportes de inventario", "~3 a 5 horas/semana", "~0 horas/semana (automatizado)"],
      ["Quiebres de stock no detectados a tiempo", "Frecuentes", "Mínimos (alerta inmediata)"],
      ["Costo de infraestructura de IA (prototipo)", "—", "S/ 0 (Groq, capa gratuita)"],
      ["Costo de hosting (prototipo)", "—", "S/ 0 (Render, plan gratuito)"],
    ],
    colFull3,
  ),
  h2("Impacto en la Toma de Decisiones"),
  bullet("El Dashboard permite identificar en segundos los productos de mayor y menor rotación."),
  bullet("El Asistente IA reduce el análisis de reposición a una sola consulta en lenguaje natural, sin cifras inventadas."),
  bullet("El reporte diario automatizado garantiza que la información llegue de forma consistente sin depender de recordatorios manuales."),

  h1("12. Objetivo vs. Indicador vs. Resultado Obtenido"),
  makeTable(
    ["Objetivo específico", "Indicador verificable", "Resultado obtenido"],
    [
      ["Persistir pedidos, inventario y caja con integridad transaccional", "100 % de pedidos descuentan stock en la misma transacción", "Cumplido. Validado por pruebas de orders."],
      ["Detectar automáticamente quiebres de stock", "Alerta activa/resuelta de forma inmediata", "Cumplido. Validado por pruebas de automation."],
      ["Generar el reporte de reposición manual y programado", "Reporte bajo demanda + generación diaria automática", "Cumplido. UI verificada + 8 pruebas de daily_report."],
      ["Responder con IA basada solo en datos reales, con manejo de errores", "100 % desde contexto real; manejo de clave y rate limit", "Cumplido. Validado por 5 pruebas de ai_assistant."],
      ["Garantizar calidad, reproducibilidad y despliegue continuo", "Pruebas en CI + imagen en GHCR + deploy en Render", "Cumplido. Pipeline en verde; despliegue automático verificado en vivo en Render."],
    ],
    colFull3,
  ),

  h1("13. Conclusiones"),
  p("El prototipo Luna Café demuestra cómo integrar de forma práctica y mantenible la gestión operativa (pedidos, inventario y caja en SQLite), la automatización de alertas y de reportes (RPA diario), el análisis comercial con inteligencia artificial generativa (SDK openai sobre Groq, con OpenAI como alternativa configurable) y prácticas modernas de ingeniería de software (Pytest, Docker, GitHub Actions y despliegue continuo en Render). La arquitectura modular facilita futuras extensiones como autenticación por roles, integración con impresoras de tickets, pronóstico de demanda multi-sucursal o nuevos canales de notificación para el RPA diario."),
];

const doc = new Document({
  styles: {
    default: {
      document: { run: { font: "Calibri", size: 21 } },
      heading1: {
        run: { font: "Cambria", size: 28, bold: true, color: NAVY },
        paragraph: { spacing: { before: 320, after: 160 }, keepNext: true, outlineLevel: 0 },
      },
      heading2: {
        run: { font: "Cambria", size: 23, bold: true, color: GOLD },
        paragraph: { spacing: { before: 220, after: 120 }, keepNext: true, outlineLevel: 1 },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1350, bottom: 1350, left: 1350, right: 1350 },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({ children: [PageNumber.CURRENT] }),
                new TextRun({ text: " / " }),
                new TextRun({ children: [PageNumber.TOTAL_PAGES] }),
              ],
            }),
          ],
        }),
      },
      children: [...cover, ...body],
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, buf);
  console.log("Escrito:", OUT);
});
