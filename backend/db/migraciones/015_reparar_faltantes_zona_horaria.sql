-- Repara lo que hizo la tarea de faltantes automáticos mientras la base estaba en UTC (ver 014): desde las 18:00 de
-- Guatemala marcaba como Faltante los turnos del mismo día y los registraba en faltistas.
--
-- Solo se revierten los turnos de hoy o posteriores (hora de Guatemala) que marcó el sistema: esos están mal con
-- seguridad, porque la tarea solo debe marcar días que ya terminaron. Los de días anteriores se quedan como están: es lo
-- mismo que la tarea habría hecho a la medianoche. Los turnos vuelven a Creada y se borra su falta automática.
WITH estados AS (
  SELECT (SELECT id_estado_turno FROM public.tbl_estados_turno WHERE descripcion = 'Creada') AS creada,
         (SELECT id_estado_turno FROM public.tbl_estados_turno WHERE descripcion = 'Faltante') AS faltante
), revertidos AS (
  UPDATE public.tbl_turnos t
     SET id_estado_turno = e.creada,
         usuario_actualizacion = 'sistema (corrección de zona horaria)',
         fecha_actualizacion = now() AT TIME ZONE 'America/Guatemala'
    FROM estados e
   WHERE t.id_estado_turno = e.faltante
     AND t.usuario_actualizacion = 'sistema'
     AND t.fecha_turno >= (now() AT TIME ZONE 'America/Guatemala')::date
  RETURNING t.no_afiliacion, t.id_clinica, t.fecha_turno
)
DELETE FROM public.tbl_faltistas f
 USING revertidos r
 WHERE f.no_afiliacion = r.no_afiliacion
   AND f.id_clinica = r.id_clinica
   AND f.fecha_falta = r.fecha_turno
   AND f.usuario_creacion = 'sistema';
