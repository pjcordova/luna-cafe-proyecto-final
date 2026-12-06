const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  Footer, PageNumber, NumberFormat, PageBreak,
} = require("docx");

const OUT = path.join(__dirname, "..", "docs", "entregables", "01_propuesta_inicial.docx");

const GOLD = "B99A65";
const NAVY = "18263D";
const INK = "493C36";

function h1(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_1 });
}
function h2(text) {
  return new Paragraph({ text, heading: HeadingLevel.HEADING_2 });
}
function p(text, opts = {}) {
  return new Paragraph({ children: [new TextRun({ text, ...opts })], spacing: { after: 160 } });
}
function bullet(text) {
  return new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 80 } });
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
  new Paragraph({ text: "", spacing: { after: 800 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Universidad Tecnológica del Perú (UTP)", bold: true, size: 32, color: NAVY })],
    spacing: { after: 100 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Herramientas de Desarrollo Profesional TIC", size: 24, color: INK })],
    spacing: { after: 600 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Luna Café", bold: true, size: 56, color: NAVY })],
    spacing: { after: 80 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "Propuesta Inicial del Proyecto", size: 30, color: GOLD, italics: true })],
    spacing: { after: 100 },
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({
      text: "Plataforma Web Inteligente para la Gestión de Pedidos, Inventario y Análisis Comercial con IA",
      size: 22, color: INK,
    })],
    spacing: { after: 700 },
  }),
  coverLine("Docente", "Javier Alonso Rengifo Gonzales"),
  coverLine("Grupo", "2"),
  coverLine("Integrantes", "Aaron Antonio Gavancho Chipana (U22202210), Piero Jose Cordova Cerna (U21317697), Miguel Angel Alanya Tineo (U23256981), Andrei Kendrick Yair Bernaola Sandoval (U20302959)"),
  coverLine("Fecha", "06 de diciembre de 2026"),
  new Paragraph({ children: [new PageBreak()] }),
];

const body = [
  h1("1. Nombre del Proyecto"),
  p("Luna Café: Plataforma Web Inteligente para la Gestión de Pedidos, Inventario y Análisis Comercial con IA."),

  h1("2. Descripción de la Empresa"),
  p("Luna Café es una cafetería de especialidad ficticia orientada al consumo urbano, con una oferta diversificada que incluye café caliente, bebidas frías, tés e infusiones y repostería artesanal. Atiende ventas presenciales de alta rotación diaria, por lo que requiere control ágil de pedidos, caja y reposición oportuna de insumos."),

  h1("3. Planteamiento del Problema"),
  p("Actualmente, Luna Café gestiona el registro de pedidos, el control de existencias y el análisis de ventas mediante procesos manuales. Esta forma de trabajo genera:"),
  bullet("Riesgo de errores en el cálculo de importes y registro de órdenes."),
  bullet("Desfase entre las ventas reales y el inventario disponible, provocando quiebres de stock imprevistos."),
  bullet("Falta de alertas tempranas cuando un producto alcanza su umbral mínimo."),
  bullet("Dificultad para consolidar indicadores de ventas e identificar productos de alta o baja rotación."),
  bullet("Reportes de reposición elaborados manualmente, sin periodicidad garantizada."),

  h1("4. Objetivos"),
  h2("Objetivo General"),
  p("Desarrollar un prototipo web funcional que integre la gestión de pedidos y caja, el control automatizado de inventario, la automatización de reportes (RPA), el análisis comercial mediante inteligencia artificial, la visualización de datos y prácticas modernas de contenerización e integración continua."),
  h2("Objetivos Específicos (medibles y vinculados a la solución)"),
  bullet("Persistir pedidos, inventario y caja en SQLite con integridad transaccional: el 100 % de los pedidos descuentan stock en la misma transacción atómica."),
  bullet("Detectar automáticamente quiebres de stock: toda venta o ajuste de inventario dispara la sincronización de alertas, sin pasos manuales."),
  bullet("Automatizar la generación del reporte de reposición, de forma manual y programada (diaria) mediante un script RPA y GitHub Actions."),
  bullet("Responder consultas administrativas y recomendaciones de reposición con IA (SDK openai sobre Groq) basada exclusivamente en datos reales de SQLite, con manejo explícito de errores."),
  bullet("Garantizar calidad y reproducibilidad mediante pruebas automatizadas (Pytest), contenedores (Docker) y un pipeline CI/CD con despliegue automático en Render."),

  h1("5. Tecnologías Seleccionadas"),
  bullet("Python: lenguaje principal de desarrollo modular y lógica de negocio."),
  bullet("Streamlit + Plotly: interfaz web administrativa y visualización de datos."),
  bullet("SQLite: base de datos ligera y embebida con soporte transaccional ACID."),
  bullet("SDK openai sobre Groq (alternativa: OpenAI): análisis comercial en lenguaje natural y recomendaciones inteligentes, sin costo para este prototipo académico."),
  bullet("Pytest: pruebas unitarias y funcionales automatizadas."),
  bullet("Docker y Docker Compose: contenerización reproducible y persistencia mediante volúmenes."),
  bullet("GitHub Actions: integración continua, publicación de la imagen en GHCR y disparo del despliegue en Render."),
  bullet("Render: despliegue en la nube del contenedor Docker con despliegue automático (CI/CD)."),

  h1("6. Solución Propuesta"),
  p("Se propone una aplicación web modular con cinco ejes conectados sobre una única base de datos SQLite:"),
  bullet("Panel Administrativo (Dashboard) con métricas clave y gráficos en tiempo real."),
  bullet("Módulo de Pedidos y Caja con validación de stock, descuento atómico de inventario y arqueo de turno."),
  bullet("Motor de Automatización que sincroniza alertas y construye reportes de reposición descargables."),
  bullet("Automatización RPA diaria que genera y, opcionalmente, envía el reporte por correo o Telegram sin intervención manual."),
  bullet("Asistente IA y Sistema de Reposición Inteligente que combina historial de ventas, existencias actuales y stock mínimo para apoyar las decisiones del administrador."),
];

const doc = new Document({
  styles: {
    default: {
      document: { run: { font: "Calibri", size: 22 } },
      heading1: {
        run: { font: "Cambria", size: 30, bold: true, color: NAVY },
        paragraph: { spacing: { before: 320, after: 160 }, keepNext: true },
      },
      heading2: {
        run: { font: "Cambria", size: 25, bold: true, color: GOLD },
        paragraph: { spacing: { before: 220, after: 120 }, keepNext: true },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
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
