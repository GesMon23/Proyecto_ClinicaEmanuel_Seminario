-- Inventario de insumos y artículos: una sola bodega, con entradas, salidas y ajustes registrados a mano.
-- La existencia vive en el lote y solo cambia junto con un movimiento, que guarda qué usuario lo hizo. Los movimientos
-- no se editan ni se borran: un error se corrige con un ajuste.
-- Cantidades enteras en la unidad mínima del artículo (una caja de 100 entra como 100 unidades).

-- ---- Permisos: una pestaña por función. Los ajustes van aparte para que quien entrega insumos no cuadre los faltantes.
INSERT INTO public.tbl_permisos (codigo, modulo, pestana, descripcion, orden) VALUES
  ('inventario.existencias', 'Inventario', 'Existencias', 'Ver existencias y alertas de mínimo y vencimiento', 74),
  ('inventario.entradas',    'Inventario', 'Entradas',    'Registrar entradas a la bodega', 75),
  ('inventario.salidas',     'Inventario', 'Salidas',     'Registrar salidas de la bodega', 76),
  ('inventario.movimientos', 'Inventario', 'Movimientos', 'Consultar el historial: quién registró cada entrada, salida o ajuste', 77),
  ('inventario.articulos',   'Inventario', 'Artículos',   'Crear y editar artículos', 78),
  ('inventario.ajustes',     'Inventario', 'Conteo físico', 'Corregir la existencia según el conteo físico', 79)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO public.tbl_roles (nombre, descripcion, estado) VALUES
  ('RolInventario', 'Manejo del inventario de insumos y articulos', true)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO public.tbl_rol_permiso (id_rol, id_permiso, usuario_creacion)
SELECT r.id_rol, p.id_permiso, 'migracion_016'
FROM public.tbl_roles r JOIN public.tbl_permisos p ON p.codigo LIKE 'inventario.%'
WHERE r.nombre IN ('RolInventario', 'RolGestionUsuarios')
ON CONFLICT DO NOTHING;

-- ---- Tablas
CREATE TABLE public.tbl_inv_categorias (
  id_categoria bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  nombre text NOT NULL UNIQUE
);

INSERT INTO public.tbl_inv_categorias (nombre) VALUES
  ('HEMODIÁLISIS'), ('MEDICAMENTOS'), ('LABORATORIO'), ('LIMPIEZA'), ('PAPELERÍA'), ('OTROS');

CREATE TABLE public.tbl_inv_articulos (
  id_articulo bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  codigo text NOT NULL UNIQUE,
  nombre text NOT NULL UNIQUE,
  id_categoria bigint NOT NULL REFERENCES public.tbl_inv_categorias (id_categoria),
  unidad text NOT NULL,
  existencia_minima integer NOT NULL DEFAULT 0 CHECK (existencia_minima >= 0),
  maneja_lote boolean NOT NULL DEFAULT true, -- true: cada entrada pide número de lote y vencimiento
  estado boolean NOT NULL DEFAULT true,
  usuario_creacion text,
  fecha_creacion timestamp NOT NULL DEFAULT now(),
  usuario_actualizacion text,
  fecha_actualizacion timestamp
);
CREATE INDEX idx_inv_articulos_categoria ON public.tbl_inv_articulos (id_categoria);

-- Un artículo que no maneja lote tiene un solo renglón, con numero = '' y sin vencimiento
CREATE TABLE public.tbl_inv_lotes (
  id_lote bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  id_articulo bigint NOT NULL REFERENCES public.tbl_inv_articulos (id_articulo),
  numero text NOT NULL DEFAULT '',
  vence date,
  existencia integer NOT NULL DEFAULT 0 CHECK (existencia >= 0),
  UNIQUE (id_articulo, numero)
);

CREATE TABLE public.tbl_inv_movimientos (
  id_movimiento bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  tipo text NOT NULL CHECK (tipo IN ('ENTRADA', 'SALIDA', 'AJUSTE')),
  motivo text NOT NULL,
  id_usuario bigint NOT NULL REFERENCES public.tbl_usuarios (id_usuario), -- quién lo registró (usuario de la sesión)
  fecha timestamp NOT NULL DEFAULT now(),
  proveedor text,
  documento text,
  id_clinica bigint REFERENCES public.tbl_clinica (id_clinica), -- destino de una salida
  observaciones text
);
CREATE INDEX idx_inv_movimientos_fecha ON public.tbl_inv_movimientos (fecha DESC, id_movimiento DESC);
CREATE INDEX idx_inv_movimientos_usuario ON public.tbl_inv_movimientos (id_usuario);

CREATE TABLE public.tbl_inv_movimiento_detalle (
  id_detalle bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  id_movimiento bigint NOT NULL REFERENCES public.tbl_inv_movimientos (id_movimiento),
  id_lote bigint NOT NULL REFERENCES public.tbl_inv_lotes (id_lote),
  cantidad integer NOT NULL CHECK (cantidad <> 0), -- positiva si entra, negativa si sale
  existencia_final integer NOT NULL,               -- la del lote después de esta línea
  costo_unitario numeric(12, 2) CHECK (costo_unitario >= 0)
);
CREATE INDEX idx_inv_detalle_movimiento ON public.tbl_inv_movimiento_detalle (id_movimiento);
CREATE INDEX idx_inv_detalle_lote ON public.tbl_inv_movimiento_detalle (id_lote);

-- El historial no se edita ni se borra. Va con trigger y no quitando el permiso, porque db/usuarioApp.js vuelve a dar
-- UPDATE y DELETE sobre todas las tablas en cada arranque.
CREATE FUNCTION public.fn_inv_historial_fijo() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'HISTORIAL_FIJO: Los movimientos de inventario no se editan ni se borran';
END;
$$;
CREATE TRIGGER trg_inv_movimientos_fijo BEFORE UPDATE OR DELETE ON public.tbl_inv_movimientos
  FOR EACH ROW EXECUTE FUNCTION public.fn_inv_historial_fijo();
CREATE TRIGGER trg_inv_detalle_fijo BEFORE UPDATE OR DELETE ON public.tbl_inv_movimiento_detalle
  FOR EACH ROW EXECUTE FUNCTION public.fn_inv_historial_fijo();

-- ---- Artículos: crea (p_id NULL) o edita. La categoría se escribe por nombre y se crea si no existe.
CREATE PROCEDURE public.sp_inv_guardar_articulo(
  IN p_codigo text, IN p_nombre text, IN p_categoria text, IN p_unidad text, IN p_minimo integer,
  IN p_maneja_lote boolean, IN p_estado boolean, IN p_actor text, INOUT p_id bigint
) LANGUAGE plpgsql AS $$
DECLARE
  v_codigo text := upper(trim(p_codigo));
  v_nombre text := upper(trim(p_nombre));
  v_categoria text := upper(trim(p_categoria));
  v_id_categoria bigint;
  v_previo public.tbl_inv_articulos;
BEGIN
  IF p_id IS NOT NULL THEN
    SELECT * INTO v_previo FROM public.tbl_inv_articulos WHERE id_articulo = p_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'ARTICULO_NO_ENCONTRADO: El artículo no existe'; END IF;
    IF v_previo.maneja_lote <> p_maneja_lote AND EXISTS (SELECT 1 FROM public.tbl_inv_lotes WHERE id_articulo = p_id) THEN
      RAISE EXCEPTION 'ARTICULO_CON_MOVIMIENTOS: El artículo ya tiene movimientos: no se puede cambiar si maneja lote';
    END IF;
    IF NOT p_estado AND EXISTS (SELECT 1 FROM public.tbl_inv_lotes WHERE id_articulo = p_id AND existencia > 0) THEN
      RAISE EXCEPTION 'ARTICULO_CON_EXISTENCIA: El artículo todavía tiene existencia: regístrele la salida antes de desactivarlo';
    END IF;
  END IF;
  IF EXISTS (SELECT 1 FROM public.tbl_inv_articulos WHERE codigo = v_codigo AND id_articulo IS DISTINCT FROM p_id) THEN
    RAISE EXCEPTION 'ARTICULO_DUPLICADO: Ya existe un artículo con el código %', v_codigo;
  END IF;
  IF EXISTS (SELECT 1 FROM public.tbl_inv_articulos WHERE nombre = v_nombre AND id_articulo IS DISTINCT FROM p_id) THEN
    RAISE EXCEPTION 'ARTICULO_DUPLICADO: Ya existe un artículo con el nombre %', v_nombre;
  END IF;

  INSERT INTO public.tbl_inv_categorias (nombre) VALUES (v_categoria) ON CONFLICT (nombre) DO NOTHING;
  SELECT id_categoria INTO v_id_categoria FROM public.tbl_inv_categorias WHERE nombre = v_categoria;

  IF p_id IS NULL THEN
    INSERT INTO public.tbl_inv_articulos
      (codigo, nombre, id_categoria, unidad, existencia_minima, maneja_lote, estado, usuario_creacion)
    VALUES (v_codigo, v_nombre, v_id_categoria, upper(trim(p_unidad)), p_minimo, p_maneja_lote, p_estado, p_actor)
    RETURNING id_articulo INTO p_id;
  ELSE
    UPDATE public.tbl_inv_articulos
       SET codigo = v_codigo, nombre = v_nombre, id_categoria = v_id_categoria, unidad = upper(trim(p_unidad)),
           existencia_minima = p_minimo, maneja_lote = p_maneja_lote, estado = p_estado,
           usuario_actualizacion = p_actor, fecha_actualizacion = now()
     WHERE id_articulo = p_id;
  END IF;
END;
$$;

-- ---- Entrada. p_lineas: [{ id_articulo, lote, vence, cantidad, costo }]
-- Los artículos se bloquean siempre en orden de id: dos registros a la vez esperan turno y no se traban entre sí.
CREATE PROCEDURE public.sp_inv_registrar_entrada(
  IN p_usuario bigint, IN p_motivo text, IN p_proveedor text, IN p_documento text, IN p_observaciones text,
  IN p_lineas jsonb, INOUT p_id_movimiento bigint
) LANGUAGE plpgsql AS $$
DECLARE
  v_linea record;
  v_articulo public.tbl_inv_articulos;
  v_lote public.tbl_inv_lotes;
  v_numero text;
BEGIN
  PERFORM 1 FROM public.tbl_inv_articulos
   WHERE id_articulo IN (SELECT (x->>'id_articulo')::bigint FROM jsonb_array_elements(p_lineas) x)
   ORDER BY id_articulo FOR UPDATE;

  INSERT INTO public.tbl_inv_movimientos (tipo, motivo, id_usuario, proveedor, documento, observaciones)
  VALUES ('ENTRADA', p_motivo, p_usuario, p_proveedor, p_documento, p_observaciones)
  RETURNING id_movimiento INTO p_id_movimiento;

  FOR v_linea IN
    SELECT * FROM jsonb_to_recordset(p_lineas)
      AS x(id_articulo bigint, lote text, vence date, cantidad integer, costo numeric)
  LOOP
    SELECT * INTO v_articulo FROM public.tbl_inv_articulos WHERE id_articulo = v_linea.id_articulo;
    IF NOT FOUND THEN RAISE EXCEPTION 'ARTICULO_NO_ENCONTRADO: El artículo no existe'; END IF;
    IF NOT v_articulo.estado THEN
      RAISE EXCEPTION 'ARTICULO_INACTIVO: % está inactivo', v_articulo.nombre;
    END IF;
    IF v_articulo.maneja_lote THEN
      v_numero := upper(trim(COALESCE(v_linea.lote, '')));
      IF v_numero = '' OR v_linea.vence IS NULL THEN
        RAISE EXCEPTION 'LOTE_REQUERIDO: Indique el lote y el vencimiento de %', v_articulo.nombre;
      END IF;
      IF v_linea.vence < CURRENT_DATE THEN
        RAISE EXCEPTION 'LOTE_VENCIDO: El lote % de % ya venció', v_numero, v_articulo.nombre;
      END IF;
    ELSE
      v_numero := '';
      v_linea.vence := NULL;
    END IF;

    INSERT INTO public.tbl_inv_lotes (id_articulo, numero, vence)
    VALUES (v_linea.id_articulo, v_numero, v_linea.vence)
    ON CONFLICT (id_articulo, numero) DO NOTHING;
    SELECT * INTO v_lote FROM public.tbl_inv_lotes WHERE id_articulo = v_linea.id_articulo AND numero = v_numero;
    IF v_lote.vence IS DISTINCT FROM v_linea.vence THEN
      RAISE EXCEPTION 'LOTE_DISTINTO: El lote % de % ya está registrado con vencimiento %',
        v_numero, v_articulo.nombre, to_char(v_lote.vence, 'DD/MM/YYYY');
    END IF;

    UPDATE public.tbl_inv_lotes SET existencia = existencia + v_linea.cantidad
     WHERE id_lote = v_lote.id_lote RETURNING * INTO v_lote;
    INSERT INTO public.tbl_inv_movimiento_detalle (id_movimiento, id_lote, cantidad, existencia_final, costo_unitario)
    VALUES (p_id_movimiento, v_lote.id_lote, v_linea.cantidad, v_lote.existencia, v_linea.costo);
  END LOOP;
END;
$$;

-- ---- Salida. p_lineas: [{ id_lote, cantidad }]; el usuario elige el lote.
-- Un lote vencido no se entrega: solo sale como baja o devolución.
CREATE PROCEDURE public.sp_inv_registrar_salida(
  IN p_usuario bigint, IN p_motivo text, IN p_id_clinica bigint, IN p_documento text, IN p_observaciones text,
  IN p_lineas jsonb, INOUT p_id_movimiento bigint
) LANGUAGE plpgsql AS $$
DECLARE
  v_linea record;
  v_lote record;
BEGIN
  IF p_id_clinica IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.tbl_clinica WHERE id_clinica = p_id_clinica AND estado) THEN
    RAISE EXCEPTION 'CLINICA_INVALIDA: La clínica de destino no existe o está inactiva';
  END IF;
  PERFORM 1 FROM public.tbl_inv_articulos
   WHERE id_articulo IN (
     SELECT l.id_articulo FROM jsonb_array_elements(p_lineas) x
     JOIN public.tbl_inv_lotes l ON l.id_lote = (x->>'id_lote')::bigint)
   ORDER BY id_articulo FOR UPDATE;

  INSERT INTO public.tbl_inv_movimientos (tipo, motivo, id_usuario, id_clinica, documento, observaciones)
  VALUES ('SALIDA', p_motivo, p_usuario, p_id_clinica, p_documento, p_observaciones)
  RETURNING id_movimiento INTO p_id_movimiento;

  FOR v_linea IN SELECT * FROM jsonb_to_recordset(p_lineas) AS x(id_lote bigint, cantidad integer)
  LOOP
    SELECT l.id_lote, l.numero, l.vence, l.existencia, a.nombre INTO v_lote
    FROM public.tbl_inv_lotes l JOIN public.tbl_inv_articulos a USING (id_articulo)
    WHERE l.id_lote = v_linea.id_lote;
    IF NOT FOUND THEN RAISE EXCEPTION 'LOTE_NO_ENCONTRADO: El lote no existe'; END IF;
    IF v_lote.vence < CURRENT_DATE AND p_motivo = 'ENTREGA' THEN
      RAISE EXCEPTION 'LOTE_VENCIDO: El lote % de % está vencido: solo puede salir como baja o devolución', v_lote.numero, v_lote.nombre;
    END IF;
    IF v_lote.existencia < v_linea.cantidad THEN
      RAISE EXCEPTION 'SIN_EXISTENCIA: No hay suficiente %: quedan % y se piden %', v_lote.nombre, v_lote.existencia, v_linea.cantidad;
    END IF;

    UPDATE public.tbl_inv_lotes SET existencia = existencia - v_linea.cantidad WHERE id_lote = v_linea.id_lote;
    INSERT INTO public.tbl_inv_movimiento_detalle (id_movimiento, id_lote, cantidad, existencia_final)
    VALUES (p_id_movimiento, v_linea.id_lote, -v_linea.cantidad, v_lote.existencia - v_linea.cantidad);
  END LOOP;
END;
$$;

-- ---- Ajuste de un lote al conteo físico. p_esperada: la existencia que el usuario vio en pantalla; si alguien registró
-- otro movimiento mientras contaba, se rechaza para no pisarlo.
CREATE PROCEDURE public.sp_inv_registrar_ajuste(
  IN p_usuario bigint, IN p_id_lote bigint, IN p_contada integer, IN p_esperada integer, IN p_observaciones text,
  INOUT p_id_movimiento bigint
) LANGUAGE plpgsql AS $$
DECLARE
  v_existencia integer;
BEGIN
  PERFORM 1 FROM public.tbl_inv_articulos
   WHERE id_articulo = (SELECT id_articulo FROM public.tbl_inv_lotes WHERE id_lote = p_id_lote) FOR UPDATE;
  SELECT existencia INTO v_existencia FROM public.tbl_inv_lotes WHERE id_lote = p_id_lote;
  IF NOT FOUND THEN RAISE EXCEPTION 'LOTE_NO_ENCONTRADO: El lote no existe'; END IF;
  IF v_existencia <> p_esperada THEN
    RAISE EXCEPTION 'EXISTENCIA_CAMBIO: La existencia cambió a % mientras se hacía el conteo: revísela y vuelva a intentar', v_existencia;
  END IF;
  IF v_existencia = p_contada THEN
    RAISE EXCEPTION 'SIN_DIFERENCIA: La cantidad contada es igual a la existencia: no hay nada que ajustar';
  END IF;

  INSERT INTO public.tbl_inv_movimientos (tipo, motivo, id_usuario, observaciones)
  VALUES ('AJUSTE', 'CONTEO', p_usuario, p_observaciones) RETURNING id_movimiento INTO p_id_movimiento;
  UPDATE public.tbl_inv_lotes SET existencia = p_contada WHERE id_lote = p_id_lote;
  INSERT INTO public.tbl_inv_movimiento_detalle (id_movimiento, id_lote, cantidad, existencia_final)
  VALUES (p_id_movimiento, p_id_lote, p_contada - v_existencia, p_contada);
END;
$$;
