// Impresión (ventana nueva + diálogo de imprimir) de los reportes de pacientes.
// Colores de DESIGN.md: primario oscuro (#467526), títulos (#3D4465), texto (#6B6B6B), primario suave (#EEF3E9),
// bordes (#D7DAE3, #EEEEEE) y fila alterna (#F2F2F2). "print-color-adjust: exact" hace que el navegador imprima
// los fondos (encabezado verde, filas alternas) en lugar de quitarlos.
import logoClinica from '@/assets/logoClinica2.png';

const escapar = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const BASE = `
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; box-sizing: border-box; }
  body { font-family: Poppins, 'Segoe UI', Arial, sans-serif; color: #3D4465; padding: 28px; }
  .logo { display: block; margin: 0 auto 10px auto; height: 96px; }
  h1 { color: #467526; font-size: 22px; font-weight: 600; margin: 4px 0 6px; text-align: center; }
  .meta { color: #6B6B6B; font-size: 12px; margin-bottom: 16px; padding-bottom: 12px; text-align: center;
    border-bottom: 2px solid #467526; }
`;

function abrir(titulo, estilos, cuerpo) {
  const html = `<html><head><meta charset="utf-8" /><title>${escapar(titulo)}</title><style>${BASE}${estilos}</style></head><body>
    <img src="${logoClinica}" class="logo" />${cuerpo}</body></html>`;
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => { w.print(); }, 300);
}

// Listado: una fila por paciente. columnas: [{ titulo, valor(p) }]
export function imprimirListado({ asunto, titulo, columnas }, filas) {
  const encabezado = ['#', ...columnas.map((c) => c.titulo)].map((t) => `<th>${escapar(t)}</th>`).join('');
  const cuerpo = filas.map((p, i) => `<tr><td>${i + 1}</td>${columnas.map((c) => `<td>${escapar(c.valor(p))}</td>`).join('')}</tr>`).join('');
  abrir(asunto, `
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th, td { border: 1px solid #EEEEEE; padding: 7px 8px; text-align: left; vertical-align: top; }
    th { background: #467526; border-color: #3A5F21; color: #ffffff; font-weight: 600; }
    tbody tr:nth-child(even) td { background: #F2F2F2; }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
    @page { size: A4 landscape; margin: 14mm; }`, `
    <h1>${escapar(titulo)}</h1>
    <div class="meta">Generado: ${new Date().toLocaleString()} — Registros: ${filas.length}</div>
    <table><thead><tr>${encabezado}</tr></thead><tbody>${cuerpo}</tbody></table>`);
}

// Detalle de un paciente. campos: [{ etiqueta, valor(p), completo }]
export function imprimirDetalle({ titulo, campos }, paciente) {
  const filas = campos.map((c) => `
    <div class="row"${c.completo ? ' style="grid-column: 1 / -1;"' : ''}><span class="label">${escapar(c.etiqueta)}:</span> ${escapar(c.valor(paciente))}</div>`).join('');
  abrir(`${titulo} ${paciente.noafiliacion || ''}`, `
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 24px; }
    .section { background: #ffffff; border: 1px solid #D7DAE3; border-top: 4px solid #467526; border-radius: 12px; padding: 16px 18px; }
    .row { margin: 4px 0; padding: 6px 0; border-bottom: 1px solid #EEEEEE; font-size: 13px; }
    .label { font-weight: 600; color: #467526; }
    @page { size: A4 portrait; margin: 14mm; }`, `
    <h1>${escapar(titulo)}</h1>
    <div class="meta">Generado: ${new Date().toLocaleString()}</div>
    <div class="section"><div class="grid">${filas}</div></div>`);
}
