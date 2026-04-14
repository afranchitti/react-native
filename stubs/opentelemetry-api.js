// Stub for @opentelemetry/api
// better-auth imports this for server-side tracing. On the React Native
// client bundle we replace it with no-ops so Metro can resolve the import
// without pulling in Node.js-only code.

const noopSpan = {
  setAttribute: () => noopSpan,
  setStatus: () => noopSpan,
  recordException: () => noopSpan,
  end: () => {},
};

const noopTracer = {
  startSpan: () => noopSpan,
  startActiveSpan: (_name, _opts, _ctx, fn) => {
    const cb = typeof _opts === "function" ? _opts
      : typeof _ctx === "function" ? _ctx
      : fn;
    return cb(noopSpan);
  },
};

export const trace = {
  getTracer: () => noopTracer,
  getActiveSpan: () => undefined,
};

export const SpanStatusCode = { OK: 1, ERROR: 2, UNSET: 0 };
export const SpanKind = { INTERNAL: 0, SERVER: 1, CLIENT: 2 };
export const context = { active: () => ({}), with: (_ctx, fn) => fn() };
export const propagation = { inject: () => {}, extract: () => ({}) };
export const diag = { setLogger: () => {}, warn: () => {}, error: () => {} };

export default { trace, SpanStatusCode, SpanKind, context, propagation, diag };
