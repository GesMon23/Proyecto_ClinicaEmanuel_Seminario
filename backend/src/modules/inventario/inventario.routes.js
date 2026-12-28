// Rutas del inventario. El permiso de cada pestaña lo exige config/permisos.js.
const express = require('express');
const service = require('./inventario.service');
const { wrap } = require('../../shared/http');
const { requireUser, sesionDe } = require('../../shared/auth');

const router = express.Router();

const falla = (mensaje) => (err, req) => {
  console.error(`Error en ${req.method} ${req.path}:`, err);
  return [500, { error: mensaje }];
};

router.get('/inventario/catalogos', requireUser, wrap(async (_req, res) => {
  res.json(await service.catalogos());
}, falla('No fue posible cargar los catálogos')));

router.get('/inventario/existencias', requireUser, wrap(async (_req, res) => {
  res.json(await service.existencias());
}, falla('No fue posible cargar las existencias')));

// ?agotados=1 incluye los lotes en cero (para ajustar un conteo)
router.get('/inventario/lotes', requireUser, wrap(async (req, res) => {
  res.json(await service.lotes(req.query.agotados === '1'));
}, falla('No fue posible cargar los lotes')));

router.get('/inventario/movimientos', requireUser, wrap(async (req, res) => {
  res.json(await service.movimientos(req.query));
}, falla('No fue posible cargar los movimientos')));

router.get('/inventario/articulos', requireUser, wrap(async (_req, res) => {
  res.json(await service.articulos());
}, falla('No fue posible cargar los artículos')));

router.post('/inventario/articulos', requireUser, wrap(async (req, res) => {
  res.status(201).json({ id_articulo: await service.guardarArticulo(null, req.body, sesionDe(req)) });
}, falla('No fue posible crear el artículo')));

router.put('/inventario/articulos/:id', requireUser, wrap(async (req, res) => {
  await service.guardarArticulo(req.params.id, req.body, sesionDe(req));
  res.json({ ok: true });
}, falla('No fue posible guardar el artículo')));

router.post('/inventario/categorias', requireUser, wrap(async (req, res) => {
  res.status(201).json({ nombre: await service.guardarCategoria(null, req.body) });
}, falla('No fue posible crear la categoría')));

router.put('/inventario/categorias/:id', requireUser, wrap(async (req, res) => {
  res.json({ nombre: await service.guardarCategoria(req.params.id, req.body) });
}, falla('No fue posible guardar la categoría')));

router.post('/inventario/entradas', requireUser, wrap(async (req, res) => {
  res.status(201).json({ id_movimiento: await service.registrarEntrada(req.body, sesionDe(req)) });
}, falla('No fue posible registrar la entrada')));

router.post('/inventario/salidas', requireUser, wrap(async (req, res) => {
  res.status(201).json({ id_movimiento: await service.registrarSalida(req.body, sesionDe(req)) });
}, falla('No fue posible registrar la salida')));

router.post('/inventario/ajustes', requireUser, wrap(async (req, res) => {
  res.status(201).json({ id_movimiento: await service.registrarAjuste(req.body, sesionDe(req)) });
}, falla('No fue posible registrar el ajuste')));

module.exports = router;
