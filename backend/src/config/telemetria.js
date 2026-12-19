// Rastreo de peticiones lentas con OpenTelemetry. Solo se activa si hay a dónde mandar las trazas:
// OTEL_EXPORTER_OTLP_ENDPOINT (p. ej. http://otel-collector:4318, el colector o Jaeger/Tempo por OTLP/HTTP).
// Sin esa variable no se carga nada y el sistema funciona igual.
//
// Se instrumenta HTTP (cada petición), Express (cada middleware y ruta) y pg (cada consulta, con su SQL sin los
// valores). De cada petición se manda la traza completa solo si tardó al menos PETICION_LENTA_MS (1000 por omisión):
// así el destino recibe lo que hay que investigar y no millones de peticiones rápidas.
//
// Tiene que cargarse ANTES que express y pg (server.js lo pide justo después de dotenv): la instrumentación envuelve
// los módulos al cargarse.
const { umbralLento, RUTAS_LARGAS } = require('./peticionesLentas');

const NANOS_POR_MS = 1e6;
const duracionMs = ([s, ns]) => s * 1000 + ns / NANOS_POR_MS;
const esRaiz = (span) => !span.parentSpanContext || span.parentSpanContext.isRemote;

// Guarda los spans de cada traza hasta que termina su span raíz (la petición). Si la petición fue lenta, los pasa
// todos al procesador por lotes (que los exporta); si no, los descarta. Las trazas que no terminan (no debería pasar)
// se olvidan al minuto para no acumular memoria.
class SoloLentas {
  constructor(siguiente, umbralMs) {
    this.siguiente = siguiente;
    this.umbralMs = umbralMs;
    this.trazas = new Map(); // traceId -> { spans, desde }
    this.limpieza = setInterval(() => this.olvidarViejas(), 60000).unref();
  }

  onStart() {}

  onEnd(span) {
    const id = span.spanContext().traceId;
    const traza = this.trazas.get(id) ?? { spans: [], desde: Date.now() };
    traza.spans.push(span);
    if (!esRaiz(span)) {
      if (traza.spans.length <= 500) this.trazas.set(id, traza);
      return;
    }
    this.trazas.delete(id);
    if (duracionMs(span.duration) >= this.umbralMs) traza.spans.forEach((s) => this.siguiente.onEnd(s));
  }

  olvidarViejas() {
    const limite = Date.now() - 60000;
    for (const [id, t] of this.trazas) if (t.desde < limite) this.trazas.delete(id);
  }

  forceFlush() { return this.siguiente.forceFlush(); }

  shutdown() {
    clearInterval(this.limpieza);
    return this.siguiente.shutdown();
  }
}

function iniciarTelemetria() {
  if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT) return null;

  const api = require('@opentelemetry/api');
  const { AsyncLocalStorageContextManager } = require('@opentelemetry/context-async-hooks');
  const { W3CTraceContextPropagator } = require('@opentelemetry/core');
  const { resourceFromAttributes } = require('@opentelemetry/resources');
  const { TracerProvider, BatchSpanProcessor } = require('@opentelemetry/sdk-trace');
  const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-http');
  const { registerInstrumentations } = require('@opentelemetry/instrumentation');
  const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
  const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');
  const { PgInstrumentation } = require('@opentelemetry/instrumentation-pg');

  const proveedor = new TracerProvider({
    resource: resourceFromAttributes({ 'service.name': process.env.OTEL_SERVICE_NAME || 'clinica-emanuel-api' }),
    spanProcessors: [new SoloLentas(new BatchSpanProcessor({ exporter: new OTLPTraceExporter() }), umbralLento())],
  });
  api.context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
  api.propagation.setGlobalPropagator(new W3CTraceContextPropagator());
  api.trace.setGlobalTracerProvider(proveedor);

  registerInstrumentations({
    tracerProvider: proveedor,
    instrumentations: [
      // Los eventos de la TV (SSE) son conexiones de horas, no peticiones lentas; la salud no interesa
      new HttpInstrumentation({
        ignoreIncomingRequestHook: (req) => {
          const ruta = (req.url || '').split('?')[0];
          return RUTAS_LARGAS.test(ruta) || /\/health$/.test(ruta);
        },
      }),
      new ExpressInstrumentation(),
      // Sin los valores de las consultas: traen datos de pacientes
      new PgInstrumentation({ enhancedDatabaseReporting: false }),
    ],
  });

  // Al apagar el contenedor se mandan las trazas que queden pendientes
  process.once('SIGTERM', () => { proveedor.shutdown().finally(() => process.exit(0)); });
  console.log(`[telemetria] trazas de peticiones de ${umbralLento()} ms o más hacia ${process.env.OTEL_EXPORTER_OTLP_ENDPOINT}`);
  return proveedor;
}

module.exports = { iniciarTelemetria, SoloLentas };
