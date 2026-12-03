function isPedidoAtivo(status) {
  return status !== 'CLOSED';
}

function lerLimitePedidos(texto) {
  const n = Number.parseInt(texto, 10);
  if (!Number.isFinite(n) || n < 1) return 5;
  return Math.min(n, 99);
}

function ultimosPedidos(itens, textoLimite) {
  const limite = lerLimitePedidos(textoLimite);
  return [...itens]
    .sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime())
    .slice(0, limite);
}

let failed = 0;
function ok(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error(msg);
  }
}

ok(isPedidoAtivo('OPEN') && isPedidoAtivo('ACKNOWLEDGED') && !isPedidoAtivo('CLOSED'), 'ativo');
ok(lerLimitePedidos('05') === 5 && lerLimitePedidos('') === 5 && lerLimitePedidos('0') === 5 && lerLimitePedidos('120') === 99, 'limite');
const lista = ultimosPedidos(
  [
    { id: 'a', capturedAt: '2026-01-01T00:00:00.000Z' },
    { id: 'b', capturedAt: '2026-03-01T00:00:00.000Z' },
    { id: 'c', capturedAt: '2026-02-01T00:00:00.000Z' },
  ],
  '02',
);
ok(lista.map((item) => item.id).join(',') === 'b,c', 'ultimos');

if (!failed) console.log('ok filtros alerta');
process.exit(failed ? 1 : 0);
