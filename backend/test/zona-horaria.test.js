// Zona horaria de la clínica (migración 014 y shared/fechas.js). Antes la base usaba UTC: desde las 18:00 de Guatemala
// CURRENT_DATE era el día siguiente, Asignación salía vacía y los turnos del día se marcaban como Faltante.
const { test, after } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { assert, pool, tx, paciente, clinicaHemodialisis, crearTurno, estadoDe } = require('./helpers');
const { fechaLocal, fechaHoraLocal, haceDias } = require('../src/shared/fechas');

after(() => pool.end());

test('base: las sesiones usan la hora de Guatemala y CURRENT_DATE es el día de Guatemala', async () => {
  const { rows: [r] } = await pool.query(`
    SELECT current_setting('TimeZone') AS zona,
           CURRENT_DATE = (now() AT TIME ZONE 'America/Guatemala')::date AS hoy_local`);
  assert.equal(r.zona, 'America/Guatemala');
  assert.equal(r.hoy_local, true);
});

test('fechas: "hoy" y la hora se arman con la fecha local, no con la de UTC', () => {
  // 23:30 locales: en UTC ya sería el día siguiente
  const noche = new Date(2026, 11, 22, 23, 30, 5);
  assert.equal(fechaLocal(noche), '2026-12-22');
  assert.equal(fechaHoraLocal(noche), '2026-12-22 23:30:05');
  assert.equal(haceDias(1, new Date(2026, 0, 1, 12)), '2025-12-31');
  assert.equal(haceDias(90, new Date(2026, 2, 31, 12)), '2025-12-31');
});

test('migración 015: los turnos de hoy marcados Faltante por el sistema vuelven a Creada; los de días pasados no', async () => {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'migraciones', '015_reparar_faltantes_zona_horaria.sql'), 'utf8');
  await tx(async (c) => {
    const clinica = await clinicaHemodialisis(c);
    const deHoy = await crearTurno(c, await paciente(c), clinica);
    const deAyer = await crearTurno(c, await paciente(c), clinica);
    await c.query('UPDATE tbl_turnos SET fecha_turno = CURRENT_DATE - 1 WHERE id_turno = $1', [deAyer]);

    // Lo que hacía la tarea con la base en UTC: Faltante por el sistema y su falta automática
    await c.query(`
      UPDATE tbl_turnos SET id_estado_turno = (SELECT id_estado_turno FROM tbl_estados_turno WHERE descripcion = 'Faltante'),
             usuario_actualizacion = 'sistema', fecha_actualizacion = now()
       WHERE id_turno = ANY($1)`, [[deHoy, deAyer]]);
    await c.query(`
      INSERT INTO tbl_faltistas (no_afiliacion, id_clinica, fecha_falta, motivo_falta, usuario_creacion, fecha_creacion)
      SELECT no_afiliacion, id_clinica, fecha_turno, 'automático', 'sistema', now() FROM tbl_turnos WHERE id_turno = ANY($1)`,
    [[deHoy, deAyer]]);

    await c.query(sql);

    const faltaDe = async (id) => (await c.query(`
      SELECT count(*)::int AS n FROM tbl_faltistas f JOIN tbl_turnos t
        ON t.no_afiliacion = f.no_afiliacion AND t.id_clinica = f.id_clinica AND t.fecha_turno = f.fecha_falta
       WHERE t.id_turno = $1`, [id])).rows[0].n;
    assert.equal(await estadoDe(c, deHoy), 'Creada', 'el turno de hoy vuelve a Creada');
    assert.equal(await faltaDe(deHoy), 0, 'y se borra su falta automática');
    assert.equal(await estadoDe(c, deAyer), 'Faltante', 'el de ayer se queda: la tarea lo habría marcado a medianoche');
    assert.equal(await faltaDe(deAyer), 1);
  });
});