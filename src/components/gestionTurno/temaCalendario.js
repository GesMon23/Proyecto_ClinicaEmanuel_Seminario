// Colores del calendario según el tema claro/oscuro (clase "dark" en <html>). FullCalendar pinta con estilos
// propios, así que se fuerzan con una hoja de estilos inyectada y con estilos en línea.
import { useEffect } from 'react';

const ID_HOJA = 'dynamic-calendar-colors';

export function aplicarTemaCalendario() {
  const oscuro = document.documentElement.classList.contains('dark');
  const numeros = oscuro ? '#cbd5e1' : '#3D4465';

  const titulo = document.querySelector('.fc-toolbar-title');
  if (titulo) titulo.style.color = oscuro ? '#f1f5f9' : '#3D4465';
  // El día de hoy queda fuera: lleva su cuadro en acento (index.css)
  document.querySelectorAll('.fc-day:not(.fc-day-today) .fc-daygrid-day-number').forEach((n) => n.style.setProperty('color', numeros, 'important'));

  const anterior = document.getElementById(ID_HOJA);
  if (anterior) anterior.remove();
  const hoja = document.createElement('style');
  hoja.id = ID_HOJA;
  hoja.textContent = `
    .fc-day:not(.fc-day-today) .fc-daygrid-day-number,
    .fc-day:not(.fc-day-today) .fc-daygrid-day-top .fc-daygrid-day-number,
    .fc-day:not(.fc-day-today) .fc-daygrid-day-frame .fc-daygrid-day-number {
      color: ${numeros} !important;
    }
    .fc-highlight {
      background: ${oscuro ? 'rgba(84, 140, 47, 0.35)' : '#E4EED9'} !important;
      border: 2px solid ${oscuro ? '#6AAE45' : '#548C2F'} !important;
      border-radius: 0.5rem !important;
      box-shadow: 0 6px 14px rgba(84, 140, 47, 0.35) !important;
    }
    /* Días disponibles: verde más discreto que el de la selección */
    .fc .fc-daygrid-day.dia-disponible {
      background-color: ${oscuro ? '#19290F' : '#F3F7EF'} !important;
      cursor: pointer;
    }
    .fc .fc-daygrid-day.dia-disponible:hover {
      background-color: ${oscuro ? '#2F4D1C' : '#E4EED9'} !important;
    }
    /* Domingos y días anteriores a hoy: bloqueados */
    .fc .fc-daygrid-day.dia-bloqueado,
    .fc .fc-daygrid-day.dia-bloqueado:hover {
      background-color: ${oscuro ? '#1e293b' : '#F2F2F2'} !important;
      cursor: not-allowed;
    }
    .fc .fc-daygrid-day.dia-bloqueado .fc-daygrid-day-number {
      color: ${oscuro ? '#64748b' : '#A0A0A0'} !important;
      text-decoration: line-through;
    }
  `;
  document.head.appendChild(hoja);
}

// Reaplica los colores cuando cambia la clase del <html> (cambio de tema)
export function useTemaCalendario() {
  useEffect(() => {
    const observador = new MutationObserver((mutaciones) => {
      if (mutaciones.some((m) => m.type === 'attributes' && m.attributeName === 'class')) {
        setTimeout(aplicarTemaCalendario, 50);
      }
    });
    observador.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observador.disconnect();
  }, []);
}
