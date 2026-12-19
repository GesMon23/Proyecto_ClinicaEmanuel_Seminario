// Fotos de pacientes en disco (backend/fotos): un archivo <no_afiliacion>.<ext> por paciente, JPG o PNG.
const fs = require('fs');
const path = require('path');
const { HttpError } = require('../../shared/http');

const FOTOS_DIR = path.join(__dirname, '../../../fotos');
if (!fs.existsSync(FOTOS_DIR)) {
  fs.mkdirSync(FOTOS_DIR, { recursive: true });
}

// Las fotos son datos de salud: ni el navegador ni un proxy intermedio las guardan. Se usa en todas las rutas que
// entregan una foto (express.static de /fotos y los sendFile).
const CACHE_FOTO = 'private, no-store';
const opcionesEnvio = { cacheControl: false, headers: { 'Cache-Control': CACHE_FOTO } };
const opcionesEstaticas = { cacheControl: false, setHeaders: (res) => res.setHeader('Cache-Control', CACHE_FOTO) };

// El nombre del archivo sale del No. de afiliación (que llega en la URL y Express decodifica, p. ej. %2F -> /):
// solo letras, dígitos, guion y guion bajo, para que nunca apunte fuera de la carpeta de fotos
const AFILIACION_SEGURA = /^[A-Za-z0-9_-]{1,40}$/;
function nombreSeguro(noAfiliacion) {
  const id = String(noAfiliacion ?? '').trim();
  if (!AFILIACION_SEGURA.test(id)) throw new HttpError(400, { detail: 'Número de afiliación inválido para la foto.' });
  return id;
}

// Devuelve la ruta solo si queda dentro de FOTOS_DIR
const RAIZ = path.resolve(FOTOS_DIR) + path.sep;
const dentroDeFotos = (ruta) => (path.resolve(ruta).startsWith(RAIZ) ? ruta : null);

// ---- Contenido de la imagen ----
// El formato se reconoce por los primeros bytes del archivo, no por lo que dice el navegador. Solo JPG y PNG: el carné
// en PDF (PDFKit) no lee otros. La cámara del sistema manda JPG de unos 100 KB; 5 MB deja margen para una foto subida.
const FORMATOS = [
  { ext: 'jpg', firma: Buffer.from([0xff, 0xd8, 0xff]) },
  { ext: 'png', firma: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) },
];
const MAX_BYTES = 5 * 1024 * 1024;
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

// { ext, datos } de una data URL (o, si se permite, de base64 sin prefijo); HttpError si no es una imagen válida
function leerImagen(raw, { soloDataUrl }) {
  const texto = String(raw ?? '').trim();
  if (!texto) throw new HttpError(400, { detail: 'No se recibió la imagen.' });
  const m = texto.match(/^data:image\/[a-z0-9.+-]+;base64,([\s\S]*)$/i);
  if (!m && soloDataUrl) throw new HttpError(400, { detail: 'Formato de imagen inválido.' });
  const base64 = (m ? m[1] : texto).replace(/\s/g, '');
  if (!BASE64.test(base64)) throw new HttpError(400, { detail: 'Formato de imagen inválido.' });
  if (base64.length > Math.ceil(MAX_BYTES / 3) * 4) throw new HttpError(413, { detail: 'La foto no puede pasar de 5 MB.' });
  const datos = Buffer.from(base64, 'base64');
  const formato = FORMATOS.find((f) => datos.length > f.firma.length && datos.subarray(0, f.firma.length).equals(f.firma));
  if (!formato) throw new HttpError(400, { detail: 'La foto debe ser una imagen JPG o PNG.' });
  return { ext: formato.ext, datos };
}

// ---- Archivos de cada paciente ----
// Un archivo es de un paciente solo si su nombre (sin extensión) es exactamente su No. de afiliación. Nunca por
// prefijo: hay afiliaciones con sufijo ('123' y '123PG' son pacientes distintos).
const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp'];
function esDelPaciente(archivo, id) {
  const { name, ext } = path.parse(archivo);
  return name.toLowerCase() === String(id).toLowerCase() && EXTENSIONES.includes(ext.toLowerCase());
}

function archivosDelPaciente(id) {
  try {
    return fs.readdirSync(FOTOS_DIR).filter((f) => esDelPaciente(f, id));
  } catch (_) {
    return [];
  }
}

// Escribe la foto (primero en un temporal oculto y luego la renombra, para que nunca se sirva a medias) y borra las
// fotos anteriores del paciente con otra extensión, que si no seguirían en el disco y podrían mostrarse
function guardar(id, imagen) {
  const nombre = `${id}.${imagen.ext}`;
  const temporal = path.join(FOTOS_DIR, `.${nombre}.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(temporal, imagen.datos);
  fs.renameSync(temporal, path.join(FOTOS_DIR, nombre));
  for (const anterior of archivosDelPaciente(id)) {
    // Sin distinguir mayúsculas: en Windows '1.JPG' y '1.jpg' son el mismo archivo (el que se acaba de escribir)
    if (anterior.toLowerCase() === nombre.toLowerCase()) continue;
    try {
      fs.unlinkSync(path.join(FOTOS_DIR, anterior));
    } catch (err) {
      console.warn('[fotos] No se pudo borrar una foto anterior:', err.message);
    }
  }
  return nombre;
}

// Registro de paciente: valida la foto (data URL o base64 crudo) sin escribir nada y devuelve { nombre, guardar }.
// El archivo se escribe con guardar() solo cuando el paciente ya quedó registrado, para que una afiliación repetida no
// pise la foto de otro paciente. Si la foto no sirve devuelve null y el registro continúa sin foto.
function prepararFotoRegistro(noAfiliacion, raw) {
  try {
    const id = nombreSeguro(noAfiliacion);
    const imagen = leerImagen(raw, { soloDataUrl: false });
    return { nombre: `${id}.${imagen.ext}`, guardar: () => guardar(id, imagen) };
  } catch (err) {
    console.warn('[fotos] Foto del registro descartada:', err.message);
    return null;
  }
}

// Actualización de foto: solo data URL JPG o PNG. Valida sin escribir; guardar() escribe y devuelve el nombre.
function prepararFotoActualizacion(noAfiliacion, imagenBase64) {
  const id = nombreSeguro(noAfiliacion);
  const imagen = leerImagen(imagenBase64, { soloDataUrl: true });
  return { nombre: `${id}.${imagen.ext}`, guardar: () => guardar(id, imagen) };
}

// ¿Existe la foto? Con un id sin extensión busca la foto de ese paciente; con extensión, ese archivo exacto
function existeFoto(filename) {
  const nombre = String(filename || '');
  if (!nombre.includes('.')) return AFILIACION_SEGURA.test(nombre) && archivosDelPaciente(nombre).length > 0;
  const ruta = dentroDeFotos(path.join(FOTOS_DIR, nombre));
  return Boolean(ruta) && fs.existsSync(ruta);
}

// Ruta de la foto de un paciente (JPG antes que PNG si hubiera las dos); null si no hay
function rutaFotoPorId(id) {
  if (!AFILIACION_SEGURA.test(String(id || ''))) return null;
  const orden = (f) => EXTENSIONES.indexOf(path.extname(f).toLowerCase());
  const archivo = archivosDelPaciente(id).sort((a, b) => orden(a) - orden(b))[0];
  return archivo ? dentroDeFotos(path.join(FOTOS_DIR, archivo)) : null;
}

// Resuelve la ruta real de la foto de un paciente (url_foto guardada, variantes de extensión o búsqueda por nombre)
function resolverRutaFoto(paciente, noafiliacion) {
    const baseDir = FOTOS_DIR;
    const candidates = [];
    let url = paciente?.urlfoto || paciente?.url_foto || null;
    if (url) {
        try {
            // Si es URL absoluta, tomar el basename; si tiene prefijo /fotos/, limpiarlo
            if (/^https?:\/\//i.test(String(url))) {
                try {
                    const u = new URL(String(url));
                    url = decodeURIComponent(path.basename(u.pathname));
                } catch (_) {}
            } else {
                url = String(url).replace(/^\/+/, '').replace(/^fotos\//i, '');
            }
            // Solo un archivo de imagen: url_foto no puede llevar a otro tipo de archivo de la carpeta
            if (url && EXTENSIONES.includes(path.extname(url).toLowerCase())) candidates.push(path.join(baseDir, url));
        } catch (_) {}
    }
    // Probar variantes de extensión y mayúsculas/minúsculas
    const exts = ['.jpg', '.jpeg', '.png', '.webp', '.JPG', '.JPEG', '.PNG', '.WEBP'];
    for (const ext of exts) candidates.push(path.join(baseDir, `${noafiliacion}${ext}`));
    // Intento final: escanear el directorio y buscar por nombre exacto (sin distinguir mayúsculas) y extensión de imagen
    const hit = archivosDelPaciente(noafiliacion)[0];
    if (hit) candidates.push(path.join(baseDir, hit));
    for (const cand of candidates) {
        try { if (cand && dentroDeFotos(cand) && fs.existsSync(cand)) return cand; } catch (_) {}
    }
    return null;
}

module.exports = {
  FOTOS_DIR, CACHE_FOTO, opcionesEnvio, opcionesEstaticas, MAX_BYTES,
  prepararFotoRegistro, prepararFotoActualizacion, existeFoto, rutaFotoPorId, resolverRutaFoto, nombreSeguro,
};
