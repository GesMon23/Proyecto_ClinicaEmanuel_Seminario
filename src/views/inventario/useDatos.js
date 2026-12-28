import { useCallback, useEffect, useState } from 'react';
import { mensajeDeError } from './inventario';

// Carga una lista al abrir la pestaña. `cargar` debe ser una función estable (declarada fuera del componente).
export function useDatos(cargar, inicial) {
  const [estado, setEstado] = useState({ datos: inicial, cargando: true, error: '' });
  const recargar = useCallback(async () => {
    try {
      const datos = await cargar();
      setEstado({ datos, cargando: false, error: '' });
    } catch (e) {
      setEstado((s) => ({ ...s, cargando: false, error: mensajeDeError(e, 'No fue posible cargar los datos. Intente de nuevo.') }));
    }
  }, [cargar]);
  useEffect(() => { recargar(); }, [recargar]);
  return { ...estado, recargar };
}
