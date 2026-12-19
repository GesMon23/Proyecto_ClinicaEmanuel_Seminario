-- Índices para las búsquedas comunes. Ninguna llave foránea tenía índice y PostgreSQL no los crea solo: buscar los
-- turnos, laboratorios o informes de un paciente recorría la tabla completa. Solo se indexan las llaves que se usan
-- para buscar hijos por el padre (las de catálogos pequeños, como departamento o jornada, no lo necesitan).

-- Turnos: los procedimientos de asignar y reprogramar buscan por paciente, clínica y fecha; las pantallas de
-- llamado y la TV, por clínica y estado.
CREATE INDEX IF NOT EXISTS ix_turnos_paciente_clinica_fecha ON public.tbl_turnos (no_afiliacion, id_clinica, fecha_turno);
CREATE INDEX IF NOT EXISTS ix_turnos_clinica_estado ON public.tbl_turnos (id_clinica, id_estado_turno);
-- Turno que tiene llamado cada usuario (solo los que están en llamado)
CREATE INDEX IF NOT EXISTS ix_turnos_llamado_usuario ON public.tbl_turnos (id_usuario_llamado) WHERE id_estado_turno = 4;

-- Laboratorios del paciente, del más reciente al más antiguo, y sus parámetros
CREATE INDEX IF NOT EXISTS ix_laboratorios_paciente_fecha ON public.tbl_laboratorios (no_afiliacion, fecha_laboratorio DESC);
CREATE INDEX IF NOT EXISTS ix_parametros_laboratorio_laboratorio ON public.tbl_parametros_laboratorio (idlaboratorio);

-- Historial del paciente: referencias e informes de psicología y nutrición
CREATE INDEX IF NOT EXISTS ix_referencias_paciente ON public.tbl_referencias (no_afiliacion);
CREATE INDEX IF NOT EXISTS ix_informes_psicologia_paciente ON public.tbl_informes_psicologia (no_afiliacion);
CREATE INDEX IF NOT EXISTS ix_informe_nutricion_paciente ON public.tbl_informe_nutricion (no_afiliacion);
