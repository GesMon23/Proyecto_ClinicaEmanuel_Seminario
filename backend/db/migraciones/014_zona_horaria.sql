-- Zona horaria de la clínica para toda sesión de esta base.
--
-- La imagen de PostgreSQL arranca en UTC. Guatemala va 6 horas atrás: desde las 18:00 de Guatemala, CURRENT_DATE ya era
-- el día siguiente. Con eso la pestaña Asignación (turnos creados hoy) salía vacía y la tarea de faltantes automáticos
-- marcaba como Faltante, y registraba en faltistas, los turnos del mismo día. Afecta a todo now(), CURRENT_DATE y
-- CURRENT_TIMESTAMP de los procedimientos, así que se fija aquí, una sola vez, y no en cada uno.
--
-- Aplica a las conexiones nuevas: el backend corre las migraciones antes de abrir las suyas.
DO $$
BEGIN
  EXECUTE format('ALTER DATABASE %I SET timezone TO %L', current_database(), 'America/Guatemala');
END
$$;

-- Y en esta misma sesión, por si algo posterior de la migración usa la fecha
SET LOCAL timezone TO 'America/Guatemala';
