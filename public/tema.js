// Aplica el tema guardado (clave "theme": light, dark o system) antes de que se dibuje la página, para que la pantalla
// inicial de index.html y el primer cuadro de React salgan ya en modo oscuro si toca. contexts/theme-context.jsx lo
// sigue manejando después.
(function () {
  try {
    var tema = localStorage.getItem('theme') || 'system';
    if (tema === 'system') tema = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.classList.add(tema);
  } catch (e) { /* sin localStorage: queda el tema claro */ }
})();
