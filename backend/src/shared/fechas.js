// Fechas en la hora local de la clínica (TZ del proceso: America/Guatemala en la imagen y en docker-compose.yml).
// No usar toISOString() para "hoy": da la fecha en UTC, que desde las 18:00 de Guatemala ya es el día siguiente.

const dosDigitos = (n) => String(n).padStart(2, '0');

// 'YYYY-MM-DD' de la fecha local
function fechaLocal(fecha = new Date()) {
  return `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}`;
}

// 'YYYY-MM-DD HH:MM:SS' local, para columnas timestamp sin zona (como las guarda now() en la base)
function fechaHoraLocal(fecha = new Date()) {
  return `${fechaLocal(fecha)} ${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}:${dosDigitos(fecha.getSeconds())}`;
}

// 'YYYY-MM-DD' de hace n días (local)
function haceDias(dias, desde = new Date()) {
  const fecha = new Date(desde);
  fecha.setDate(fecha.getDate() - dias);
  return fechaLocal(fecha);
}

module.exports = { fechaLocal, fechaHoraLocal, haceDias };
