import defaultTheme from 'tailwindcss/defaultTheme';

// Paleta de DESIGN.md. Las escalas green, red y blue se reemplazan por las de la clínica para que las
// clases que ya usa el sistema (bg-green-700, text-red-600, ring-blue-500...) tomen los colores nuevos
// sin tocar cada vista. Los tokens con nombre (primario, peligro...) son para el código nuevo.
const verde = {
  50: '#F3F7EF',
  100: '#E4EED9',
  200: '#C9DDB4',
  300: '#A9CB8E',
  400: '#85B163',
  500: '#6AAE45',
  600: '#548C2F',
  700: '#467526',
  800: '#3A5F21',
  900: '#2F4D1C',
  950: '#19290F',
};

const rojo = {
  50: '#FEF0F3',
  100: '#FDE4E9',
  200: '#FBC6D1',
  300: '#F894A8',
  400: '#F95F7C',
  500: '#F72B50',
  600: '#D81E42',
  700: '#B5163A',
  800: '#911431',
  900: '#74132A',
  950: '#420613',
};

const azul = {
  50: '#EEF4FC',
  100: '#DCE9F8',
  200: '#B9D3F1',
  300: '#8BB8E8',
  400: '#5A9BDE',
  500: '#2781D5',
  600: '#1F6FBF',
  700: '#1A5C9E',
  800: '#184C80',
  900: '#173F68',
  950: '#0F2843',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', ...defaultTheme.fontFamily.sans],
      },
      // Solo se cargan los grosores 400, 500 y 600 de Poppins (src/main.jsx): bold y extrabold usan el 600
      fontWeight: { bold: '600', extrabold: '600' },
      colors: {
        green: verde,
        red: rojo,
        blue: azul,
        primario: { DEFAULT: '#548C2F', claro: '#6AAE45', oscuro: '#467526', suave: '#EEF3E9' },
        acento: { DEFAULT: '#76009F', hover: '#50006C', oscuro: '#3F0B54', suave: '#9B59B6' },
        secundario: '#392540',
        exito: { DEFAULT: '#209F84', oscuro: '#16705C', suave: '#E3F7F2' },
        info: { DEFAULT: '#2781D5', oscuro: '#1F6FBF', suave: '#EEF4FC' },
        advertencia: { DEFAULT: '#FF5C00', oscuro: '#B23C0C', suave: '#FFE9DD' },
        peligro: { DEFAULT: '#F72B50', oscuro: '#B5163A', suave: '#FDE4E9' },
        gris: { claro: '#C8C8C8', oscuro: '#6E6E6E' },
        fondo: '#E5E5E5',
        'fila-alterna': '#F2F2F2',
        borde: { DEFAULT: '#EEEEEE', campo: '#D7DAE3' },
        titulo: '#3D4465',
        texto: { DEFAULT: '#6B6B6B', tenue: '#A0A0A0' },
      },
      boxShadow: {
        activo: '0 6px 14px rgba(84, 140, 47, 0.35)',
        flotante: '0 8px 24px rgba(0, 0, 0, 0.08)',
        tarjeta: '0 1px 2px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}
