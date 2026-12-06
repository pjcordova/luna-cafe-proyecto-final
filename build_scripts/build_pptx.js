const path = require("path");
const pptxgen = require("pptxgenjs");

const DOCS = path.join(__dirname, "..", "docs");
const OUT = path.join(DOCS, "entregables", "05_presentacion.pptx");

// ---- Paleta Luna Café ----
const NAVY = "18263D";
const PARCHMENT = "E9DFC9";
const GOLD = "B99A65";
const INK = "493C36";
const WHITE = "FFFFFF";
const NAVY_LIGHT = "2F4060";
const PARCHMENT_LIGHT = "F4EEDD";

const HEAD_FONT = "Cambria";
const BODY_FONT = "Calibri";

function sizeOf(filePath) {
  const fs = require("fs");
  const buf = fs.readFileSync(filePath);
  if (buf[0] === 0x89 && buf[1] === 0x50) {
    // PNG
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // JPEG: scan SOF markers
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
  return { width: 800, height: 500 };
}

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
pres.theme = { headFontFace: HEAD_FONT, bodyFontFace: BODY_FONT };
pres.title = "Luna Café — Presentacion Final";
pres.author = "Equipo Luna Café";

const SW = 13.33, SH = 7.5;

function footer(slide, pageNum, dark) {
  slide.addText("Luna Café — Proyecto Final", {
    x: 0.5, y: SH - 0.42, w: 6, h: 0.3, fontFace: BODY_FONT, fontSize: 10,
    color: dark ? PARCHMENT : INK, italic: true, margin: 0, isTextBox: true,
  });
  slide.addText(String(pageNum), {
    x: SW - 1.0, y: SH - 0.42, w: 0.5, h: 0.3, align: "right",
    fontFace: BODY_FONT, fontSize: 10, color: dark ? GOLD : INK, margin: 0, isTextBox: true,
  });
}

function titleBar(slide, text, opts = {}) {
  const color = opts.color || NAVY;
  slide.addText(text, {
    x: 0.6, y: 0.45, w: SW - 1.2, h: 0.9, fontFace: HEAD_FONT, fontSize: 30,
    bold: true, color, align: "left", margin: 0, isTextBox: true,
  });
}

function iconCircle(slide, x, y, diameter, glyph, fillColor, glyphColor) {
  slide.addShape(pres.ShapeType.ellipse, {
    x, y, w: diameter, h: diameter, fill: { color: fillColor }, line: { type: "none" },
  });
  slide.addText(glyph, {
    x, y, w: diameter, h: diameter, align: "center", valign: "middle",
    fontFace: BODY_FONT, fontSize: diameter * 26, bold: true, color: glyphColor,
    margin: 0, isTextBox: true,
  });
}

function bulletList(slide, items, opts) {
  const o = Object.assign({
    x: 0.7, y: 1.6, w: SW - 1.4, h: 4.6, fontSize: 16, color: INK, bullet: true,
  }, opts);
  const paras = items.map((t, idx) => ({
    text: t, options: {
      bullet: o.bullet ? { code: "25CF", indent: 18 } : false,
      breakLine: idx !== items.length - 1,
      paraSpaceAfter: 14, fontSize: o.fontSize, color: o.color, fontFace: BODY_FONT,
    },
  }));
  slide.addText(paras, { x: o.x, y: o.y, w: o.w, h: o.h, valign: "top", margin: 0, isTextBox: true });
}

// ============================================================
// Slide 1 — Portada
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  iconCircle(s, 0.9, 0.85, 0.9, "☕", GOLD, NAVY);
  s.addText("Luna Café", {
    x: 0.6, y: 2.6, w: SW - 1.2, h: 1.1, fontFace: HEAD_FONT, fontSize: 54, bold: true,
    color: GOLD, align: "center", margin: 0, isTextBox: true,
  });
  s.addText("Gestión Comercial, Inventario Automatizado e Inteligencia Artificial", {
    x: 1.2, y: 3.65, w: SW - 2.4, h: 0.6, fontFace: BODY_FONT, fontSize: 20, italic: true,
    color: PARCHMENT, align: "center", margin: 0, isTextBox: true,
  });
  s.addText("Proyecto Final — Herramientas de Desarrollo Profesional TIC", {
    x: 1.2, y: 4.2, w: SW - 2.4, h: 0.5, fontFace: BODY_FONT, fontSize: 15,
    color: PARCHMENT, align: "center", margin: 0, isTextBox: true,
  });
  const meta = [
    ["Universidad", "Universidad Tecnológica del Perú (UTP)"], ["Curso", "Herramientas de Desarrollo Profesional TIC"], ["Docente", "Javier Alonso Rengifo Gonzales"],
    ["Grupo", "2"], ["Fecha", "06 de diciembre de 2026"],
  ];
  s.addText(meta.map(([k, v], i) => ({
    text: `${k}: `, options: { bold: true, color: GOLD, breakLine: false, fontFace: BODY_FONT, fontSize: 13 },
  })).reduce((acc, cur, i) => {
    acc.push(cur);
    acc.push({ text: meta[i][1] + (i < meta.length - 1 ? "   |   " : ""), options: { color: PARCHMENT, breakLine: false, fontFace: BODY_FONT, fontSize: 13 } });
    return acc;
  }, []), {
    x: 0.6, y: 6.5, w: SW - 1.2, h: 0.5, align: "center", margin: 0, isTextBox: true,
  });
  s.addNotes("[Integrante 1] Hola, somos el equipo de Luna Café. Presentamos nuestro prototipo web para resolver los problemas de registro manual de pedidos, control de inventario y falta de visibilidad comercial en una cafetería.");
}

// ============================================================
// Slide 2 — Planteamiento del Problema
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  titleBar(s, "Planteamiento del Problema");
  const items = [
    ["⚠", "Registro manual de pedidos y cálculos propensos a errores."],
    ["📦", "Desfase entre ventas reales e inventario: quiebres de stock imprevistos."],
    ["🔔", "Ausencia de alertas tempranas cuando un producto llega a su mínimo."],
    ["📊", "Decisiones comerciales sin datos consolidados ni métricas confiables."],
  ];
  let y = 1.9;
  items.forEach(([glyph, text]) => {
    iconCircle(s, 0.7, y, 0.6, glyph, PARCHMENT_LIGHT, NAVY);
    s.addText(text, {
      x: 1.55, y: y, w: SW - 2.3, h: 0.6, valign: "middle", fontFace: BODY_FONT,
      fontSize: 17, color: INK, margin: 0, isTextBox: true,
    });
    y += 1.05;
  });
  footer(s, 2, false);
  s.addNotes("[Integrante 1] Luna Café enfrenta procesos manuales en pedidos, inventario y análisis de ventas. Esto genera errores de cálculo, quiebres de stock imprevistos, falta de alertas tempranas y decisiones sin datos confiables.");
}

// ============================================================
// Slide 3 — Objetivos del Proyecto (medibles)
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: PARCHMENT };
  titleBar(s, "Objetivos del Proyecto");
  s.addText("Objetivo General", {
    x: 0.7, y: 1.55, w: SW - 1.4, h: 0.4, fontFace: HEAD_FONT, fontSize: 17, bold: true, color: INK, margin: 0, isTextBox: true,
  });
  s.addText("Prototipo web funcional que integra operación comercial, automatización RPA, inteligencia artificial y prácticas DevOps.", {
    x: 0.7, y: 1.95, w: SW - 1.4, h: 0.6, fontFace: BODY_FONT, fontSize: 15, color: INK, margin: 0, isTextBox: true,
  });
  s.addText("Objetivos Específicos — con indicador verificable", {
    x: 0.7, y: 2.65, w: SW - 1.4, h: 0.4, fontFace: HEAD_FONT, fontSize: 17, bold: true, color: INK, margin: 0, isTextBox: true,
  });
  bulletList(s, [
    "100 % de los pedidos descuentan stock en la misma transacción atómica.",
    "Alerta de inventario generada de forma inmediata tras cada venta.",
    "Reporte de reposición generado automáticamente cada día (RPA + GitHub Actions).",
    "26 pruebas automatizadas aprobadas en el pipeline de CI.",
    "Despliegue automático en Render tras cada push a la rama principal.",
  ], { x: 0.7, y: 3.1, w: SW - 1.4, h: 3.2, fontSize: 15, color: INK });
  footer(s, 3, false);
  s.addNotes("[Integrante 1] Nuestro objetivo general es un prototipo que integre operación, automatización RPA, IA y DevOps. Cada objetivo específico tiene un indicador verificable: transacciones atómicas, alertas inmediatas, reporte diario automático, 26 pruebas en CI y despliegue automático en Render.");
}

// ============================================================
// Slide 4 — Solución Propuesta (flujo)
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  titleBar(s, "Solución Propuesta");
  const steps = ["Pedido", "Validación\nde Stock", "Transacción\nSQLite", "Descuento +\nAlerta", "Caja", "Dashboard\n+ Asistente IA"];
  const n = steps.length;
  const boxW = 1.75, gap = 0.28;
  const totalW = n * boxW + (n - 1) * gap;
  let x = (SW - totalW) / 2;
  const y = 3.1;
  steps.forEach((label, idx) => {
    s.addShape(pres.ShapeType.roundRect, {
      x, y, w: boxW, h: 1.3, rectRadius: 0.08, fill: { color: idx % 2 === 0 ? NAVY : GOLD },
      line: { type: "none" },
    });
    s.addText(label, {
      x, y, w: boxW, h: 1.3, align: "center", valign: "middle", fontFace: BODY_FONT,
      fontSize: 13, bold: true, color: idx % 2 === 0 ? PARCHMENT : NAVY, margin: 0, isTextBox: true,
    });
    if (idx < n - 1) {
      s.addText("➜", {
        x: x + boxW, y, w: gap, h: 1.3, align: "center", valign: "middle",
        fontFace: BODY_FONT, fontSize: 18, bold: true, color: INK, margin: 0, isTextBox: true,
      });
    }
    x += boxW + gap;
  });
  s.addText("Un único flujo conecta la venta en caja con el inventario, las alertas automáticas y el análisis comercial con IA.", {
    x: 1.0, y: 4.9, w: SW - 2.0, h: 0.6, align: "center", italic: true, fontFace: BODY_FONT,
    fontSize: 15, color: INK, margin: 0, isTextBox: true,
  });
  footer(s, 4, false);
  s.addNotes("[Integrante 2] La solución conecta un único flujo: el pedido valida stock, ejecuta una transacción atómica en SQLite, descuenta inventario y dispara alertas, actualiza la caja del turno y alimenta el Dashboard y el Asistente IA.");
}

// ============================================================
// Slide 5 — Arquitectura y Tecnologías
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: PARCHMENT };
  titleBar(s, "Arquitectura y Tecnologías");
  const imgPath = path.join(DOCS, "diagramas", "diagrama_1_arquitectura.png");
  const dim = sizeOf(imgPath);
  const maxW = 7.4, maxH = 4.6;
  let w = maxW, h = w * (dim.height / dim.width);
  if (h > maxH) { h = maxH; w = h * (dim.width / dim.height); }
  s.addImage({ path: imgPath, x: 0.6, y: 1.65, w, h, shadow: { type: "outer", color: INK, opacity: 0.35, blur: 6, offset: 3, angle: 90 } });
  bulletList(s, [
    "Presentación: Streamlit + Plotly",
    "Lógica de negocio: módulos Python (orders, inventory, automation, analytics, ai_assistant)",
    "Datos: SQLite con volumen persistente",
    "IA: SDK openai sobre Groq (alternativa: OpenAI)",
    "Calidad y DevOps: Pytest, Docker, GitHub Actions, Render",
  ], { x: 8.2, y: 1.7, w: SW - 8.8, h: 4.6, fontSize: 13.5, color: INK });
  footer(s, 5, false);
  s.addNotes("[Integrante 2] La arquitectura es modular por capas: presentación en Streamlit, lógica de negocio en Python, persistencia en SQLite, inteligencia artificial vía el SDK de OpenAI sobre Groq, y una capa de calidad y DevOps con Pytest, Docker, GitHub Actions y Render.");
}

// ============================================================
// Slide 6 — Automatización e Innovación (RPA)
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  titleBar(s, "Automatización e Innovación");
  const imgPath = path.join(DOCS, "diagramas", "diagrama_3_rpa.png");
  const dim = sizeOf(imgPath);
  const maxW = 7.6, maxH = 3.3;
  let w = maxW, h = w * (dim.height / dim.width);
  if (h > maxH) { h = maxH; w = h * (dim.width / dim.height); }
  s.addImage({ path: imgPath, x: (SW - w) / 2, y: 1.55, w, h });
  bulletList(s, [
    "Sincronización automática de alertas de inventario (CRÍTICO / BAJO / resuelta).",
    "Automatización RPA diaria (scripts/daily_report.py + GitHub Actions cron) con envío opcional por correo o Telegram.",
    "Elemento diferenciador: Sistema Inteligente de Reposición — cruza rotación de ventas, stock actual, stock mínimo y análisis IA.",
  ], { x: 0.9, y: 1.55 + h + 0.25, w: SW - 1.8, h: 1.6, fontSize: 14, color: INK });
  footer(s, 6, false);
  s.addNotes("[Integrante 2] Cada venta sincroniza automáticamente las alertas de inventario. Además, un robot de software corre diariamente mediante GitHub Actions, generando el reporte de reposición sin intervención manual. El Sistema Inteligente de Reposición es nuestro elemento diferenciador.");
}

// ============================================================
// Slide 7 — Decisión de Proveedor de IA: Groq vs OpenAI
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: PARCHMENT };
  titleBar(s, "Decisión de Proveedor de IA: Groq vs. OpenAI");
  s.addText("Mismo SDK oficial openai · mismo chat.completions · mismo diseño de prompt — el único cambio es OPENAI_BASE_URL.", {
    x: 0.7, y: 1.5, w: SW - 1.4, h: 0.5, italic: true, fontFace: BODY_FONT, fontSize: 14, color: INK, margin: 0, isTextBox: true,
  });
  const rows = [
    [{ text: "Criterio", options: { bold: true, color: WHITE, fill: { color: NAVY } } },
     { text: "Groq (openai/gpt-oss-120b)", options: { bold: true, color: NAVY, fill: { color: GOLD } } },
     { text: "OpenAI (gpt-4o-mini)", options: { bold: true, color: WHITE, fill: { color: INK } } }],
    ["Costo para el prototipo", "Gratuito (capa de desarrollo)", "De pago (requiere saldo/tarjeta)"],
    ["Compatibilidad con el SDK openai", "Total, vía OPENAI_BASE_URL", "Nativa"],
    ["Latencia típica percibida", "Muy baja (motor LPU)", "Estándar, variable"],
    ["Recomendado para", "Prototipos académicos y demos", "Producción con presupuesto"],
  ].map((row) => row.map((cell) => typeof cell === "string"
    ? { text: cell, options: { color: INK, fontFace: BODY_FONT, fontSize: 13 } }
    : { text: cell.text, options: Object.assign({ fontFace: BODY_FONT, fontSize: 13 }, cell.options) }));
  s.addTable(rows, {
    x: 0.7, y: 2.2, w: SW - 1.4, h: 2.9, fontFace: BODY_FONT, fontSize: 13,
    border: { type: "solid", color: PARCHMENT_LIGHT, pt: 1 }, autoPage: false,
    colW: [3.4, 4.4, 4.13],
  });
  s.addText("Manejo explícito de error de límite de uso (rate limit) del proveedor, sin interrumpir los módulos operativos.", {
    x: 0.7, y: 5.3, w: SW - 1.4, h: 0.5, fontFace: BODY_FONT, fontSize: 14, color: INK, italic: true, margin: 0, isTextBox: true,
  });
  footer(s, 7, false);
  s.addNotes("[Integrante 3] Usamos el mismo SDK oficial de OpenAI apuntando a Groq, gratuito para este prototipo académico y con latencia muy baja. Cambiar a OpenAI en producción solo requiere variables de entorno. Además manejamos explícitamente el error de límite de uso sin afectar el resto de la aplicación.");
}

// ============================================================
// Slide 8 — Prompt Engineering y Manejo de Errores
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  titleBar(s, "Prompt Engineering y Manejo de Errores");
  bulletList(s, [
    "Protección de OPENAI_API_KEY mediante variables de entorno: nunca se expone en la interfaz.",
    "Inyección de contexto JSON real extraído de SQLite en cada consulta.",
    "Reglas de prompt: separación estricta entre Resultados reales y Recomendaciones.",
    "Cero alucinación de cifras: el modelo responde solo con datos observados.",
    "Manejo resiliente de errores: clave faltante, límite de uso (rate limit) y error de red, cada uno con un mensaje claro para el usuario.",
  ], { x: 0.8, y: 1.7, w: 7.2, h: 4.7, fontSize: 16, color: INK });
  // right-side callout card
  s.addShape(pres.ShapeType.roundRect, {
    x: 8.5, y: 1.9, w: 4.1, h: 4.2, rectRadius: 0.1, fill: { color: NAVY }, line: { type: "none" },
    shadow: { type: "outer", color: INK, opacity: 0.3, blur: 8, offset: 3, angle: 90 },
  });
  s.addText("Resultados (datos reales)\nvs.\nRecomendaciones", {
    x: 8.7, y: 2.2, w: 3.7, h: 1.3, align: "center", valign: "middle", fontFace: HEAD_FONT,
    fontSize: 18, bold: true, color: GOLD, margin: 0, isTextBox: true,
  });
  s.addText("El asistente separa siempre lo que observa en la base de datos de lo que sugiere hacer, citando las cifras exactas de SQLite.", {
    x: 8.9, y: 3.6, w: 3.3, h: 2.2, align: "center", valign: "top", fontFace: BODY_FONT,
    fontSize: 14, color: PARCHMENT, margin: 0, isTextBox: true,
  });
  footer(s, 8, false);
  s.addNotes("[Integrante 3] Protegemos la clave de API con variables de entorno, inyectamos contexto real de SQLite y exigimos que el modelo separe resultados reales de recomendaciones, sin inventar cifras. Los errores de clave faltante, límite de uso o red se manejan con mensajes claros.");
}

// ============================================================
// Slide 9 — Docker, Pruebas, CI/CD y Despliegue en Render
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: PARCHMENT };
  titleBar(s, "Docker, Pruebas, CI/CD y Despliegue en Render");
  const imgPath = path.join(DOCS, "diagramas", "diagrama_2_cicd.png");
  const dim = sizeOf(imgPath);
  const maxW = 10.5, maxH = 2.6;
  let w = maxW, h = w * (dim.height / dim.width);
  if (h > maxH) { h = maxH; w = h * (dim.width / dim.height); }
  s.addImage({ path: imgPath, x: (SW - w) / 2, y: 1.55, w, h });
  bulletList(s, [
    "Dockerfile con puerto dinámico $PORT · docker-compose.yml con volumen persistente ./data:/app/data.",
    "Suite Pytest (26 pruebas): pedidos, atomicidad, caja, alertas, analítica, asistente IA y reporte diario.",
    "Pipeline: push a main → pytest -v → docker build → publicación en GHCR → Deploy Hook de Render.",
  ], { x: 0.9, y: 1.55 + h + 0.25, w: SW - 1.8, h: 1.9, fontSize: 14.5, color: INK });
  footer(s, 9, false);
  s.addNotes("[Integrante 3] Validamos la calidad con 26 pruebas en Pytest. Toda la app corre en Docker con persistencia por volumen. Cada push a main dispara el pipeline de GitHub Actions: pruebas, build de la imagen, publicación en GHCR y despliegue automático en Render mediante un Deploy Hook.");
}

// ============================================================
// Slide 10 — Demostración en Vivo y Resultados
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: WHITE };
  titleBar(s, "Demostración en Vivo y Resultados");
  s.addShape(pres.ShapeType.ellipse, {
    x: 0.8, y: 1.75, w: 1.5, h: 1.5, fill: { color: GOLD }, line: { type: "none" },
  });
  s.addText("26/26", {
    x: 0.8, y: 1.75, w: 1.5, h: 1.5, align: "center", valign: "middle", fontFace: BODY_FONT,
    fontSize: 24, bold: true, color: NAVY, margin: 0, isTextBox: true,
  });
  s.addText("pruebas\naprobadas en CI", {
    x: 0.65, y: 3.3, w: 1.8, h: 0.8, align: "center", fontFace: BODY_FONT, fontSize: 12,
    color: INK, margin: 0, isTextBox: true,
  });
  const caps = [
    ["01_dashboard.jpg", "Dashboard"],
    ["02_pedidos_carrito.jpg", "Pedidos"],
    ["04_caja.jpg", "Caja"],
    ["05_inventario_alertas.jpg", "Inventario"],
    ["07_asistente_ia_consultas.jpg", "Asistente IA"],
    ["09_pytest_v.jpg", "Pytest -v"],
  ];
  const cols = 3, cardW = 2.45, cardH = 1.75, gapX = 0.2, gapY = 0.25;
  const startX = 3.0, startY = 1.45;
  caps.forEach(([file, label], idx) => {
    const col = idx % cols, row = Math.floor(idx / cols);
    const x = startX + col * (cardW + gapX), y = startY + row * (cardH + gapY);
    s.addImage({ path: path.join(DOCS, "capturas", file), x, y, w: cardW, h: cardH - 0.32, sizing: { type: "cover", w: cardW, h: cardH - 0.32 } });
    s.addText(label, {
      x, y: y + cardH - 0.3, w: cardW, h: 0.3, align: "center", fontFace: BODY_FONT,
      fontSize: 11, bold: true, color: INK, margin: 0, isTextBox: true,
    });
  });
  s.addText("Demo en vivo: https://luna-cafe-proyecto-final.onrender.com", {
    x: 0.4, y: 6.75, w: SW - 0.8, h: 0.4, align: "center", italic: true, fontFace: BODY_FONT,
    fontSize: 14, color: GOLD, bold: true, margin: 0, isTextBox: true,
  });
  footer(s, 10, false);
  s.addNotes("[Integrante 4] Todas las pruebas pasan en CI: 26 de 26. Aquí vemos el Dashboard, la Gestión de Pedidos, la Caja, el Inventario con sus alertas y el Asistente IA respondiendo con datos reales. Pueden probar la demo en vivo en el enlace que compartimos.");
}

// ============================================================
// Slide 11 — Equipo de Trabajo
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: PARCHMENT };
  titleBar(s, "Equipo de Trabajo");
  const members = [
    ["Aaron Antonio Gavancho Chipana", "Arquitectura, objetivos y presentación"],
    ["Piero Jose Cordova Cerna", "Solución, pedidos/caja y arquitectura técnica"],
    ["Miguel Angel Alanya Tineo", "IA (Groq/OpenAI), Docker, CI/CD y Render"],
    ["Andrei Kendrick Yair Bernaola Sandoval", "RPA, demo, resultados y conclusiones"],
  ];
  const cardW = 2.8, cardH = 3.6, gap = 0.35;
  const totalW = members.length * cardW + (members.length - 1) * gap;
  let x = (SW - totalW) / 2;
  const y = 2.0;
  members.forEach(([name, role]) => {
    s.addShape(pres.ShapeType.roundRect, {
      x, y, w: cardW, h: cardH, rectRadius: 0.08, fill: { color: WHITE }, line: { color: GOLD, width: 1 },
      shadow: { type: "outer", color: INK, opacity: 0.2, blur: 6, offset: 2, angle: 90 },
    });
    iconCircle(s, x + cardW / 2 - 0.55, y + 0.35, 1.1, "👤", NAVY, GOLD);
    s.addText(name, {
      x: x + 0.15, y: y + 1.65, w: cardW - 0.3, h: 0.5, align: "center", fontFace: HEAD_FONT,
      fontSize: 15, bold: true, color: NAVY, margin: 0, isTextBox: true,
    });
    s.addText(role, {
      x: x + 0.2, y: y + 2.2, w: cardW - 0.4, h: 1.2, align: "center", fontFace: BODY_FONT,
      fontSize: 12.5, color: INK, margin: 0, isTextBox: true,
    });
    x += cardW + gap;
  });
  footer(s, 11, false);
  s.addNotes("[Integrante 4] Este proyecto fue desarrollado en equipo, con participación equitativa de los cuatro integrantes en el código, la documentación, las pruebas y esta presentación.");
}

// ============================================================
// Slide 12 — Conclusiones y Trabajo Futuro
// ============================================================
{
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("Conclusiones y Trabajo Futuro", {
    x: 0.6, y: 0.7, w: SW - 1.2, h: 0.8, fontFace: HEAD_FONT, fontSize: 32, bold: true,
    color: GOLD, margin: 0, isTextBox: true,
  });
  s.addText("Conclusiones", {
    x: 0.7, y: 1.8, w: SW - 1.4, h: 0.4, fontFace: HEAD_FONT, fontSize: 18, bold: true, color: PARCHMENT, margin: 0, isTextBox: true,
  });
  bulletList(s, [
    "Integración efectiva de operación comercial, automatización RPA, inteligencia artificial y DevOps en una sola solución mantenible.",
    "Prototipo desplegado en la nube (Render) con un pipeline de integración y despliegue continuo verificado en cada push.",
  ], { x: 0.7, y: 2.2, w: SW - 1.4, h: 1.6, fontSize: 15, color: PARCHMENT });
  s.addText("Trabajo Futuro", {
    x: 0.7, y: 4.0, w: SW - 1.4, h: 0.4, fontFace: HEAD_FONT, fontSize: 18, bold: true, color: PARCHMENT, margin: 0, isTextBox: true,
  });
  bulletList(s, [
    "Autenticación por roles para distintos perfiles de usuario.",
    "Lector de código de barras para el registro de pedidos.",
    "Pronóstico temporal de demanda sobre el historial de ventas.",
  ], { x: 0.7, y: 4.4, w: SW - 1.4, h: 1.6, fontSize: 15, color: PARCHMENT });
  s.addText("¡Gracias!", {
    x: 0.6, y: 6.4, w: SW - 1.2, h: 0.7, align: "center", fontFace: HEAD_FONT, fontSize: 24,
    bold: true, color: GOLD, margin: 0, isTextBox: true,
  });
  s.addNotes("[Integrante 4] Luna Café demuestra cómo Python, inteligencia artificial, automatización RPA y una cultura de integración y despliegue continuo pueden resolver problemas reales de un negocio pequeño. Muchas gracias.");
}

pres.writeFile({ fileName: OUT }).then(() => {
  console.log("Escrito:", OUT);
});
