import * as net from 'net';

export function parseRedisUrl(url: string): { host: string; port: number } {
  try {
    const u = new URL(url);
    return { host: u.hostname || '127.0.0.1', port: u.port ? Number(u.port) : 6379 };
  } catch {
    return { host: '127.0.0.1', port: 6379 };
  }
}

function encodeResp(args: string[]): Buffer {
  const chunks = [`*${args.length}\r\n`];
  for (const arg of args) {
    const buf = Buffer.from(arg, 'utf8');
    chunks.push(`$${buf.length}\r\n`, arg, '\r\n');
  }
  return Buffer.from(chunks.join(''), 'utf8');
}

/** Cliente RESP mínimo (GET/SET/PING). Sem senha — porta só localhost. */
export function redisCommand(
  url: string,
  args: string[],
  timeoutMs = 200,
): Promise<string | null> {
  const { host, port } = parseRedisUrl(url);
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    let acc = Buffer.alloc(0);
    const done = (value: string | null) => {
      socket.destroy();
      resolve(value);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    socket.on('error', () => {
      clearTimeout(timer);
      done(null);
    });
    socket.on('data', (chunk) => {
      acc = Buffer.concat([acc, chunk]);
      const parsed = tryParseSimple(acc);
      if (parsed !== undefined) {
        clearTimeout(timer);
        done(parsed);
      }
    });
    socket.on('connect', () => {
      socket.write(encodeResp(args));
    });
  });
}

function tryParseSimple(buf: Buffer): string | null | undefined {
  const text = buf.toString('utf8');
  if (text.length < 2) return undefined;
  const type = text[0];
  if (type === '+') {
    const i = text.indexOf('\r\n');
    if (i < 0) return undefined;
    return text.slice(1, i);
  }
  if (type === '-') {
    const i = text.indexOf('\r\n');
    if (i < 0) return undefined;
    return null;
  }
  if (type === ':') {
    const i = text.indexOf('\r\n');
    if (i < 0) return undefined;
    return text.slice(1, i);
  }
  if (type === '$') {
    const i = text.indexOf('\r\n');
    if (i < 0) return undefined;
    const n = Number.parseInt(text.slice(1, i), 10);
    if (n < 0) return null;
    const start = i + 2;
    const end = start + n;
    if (buf.length < end + 2) return undefined;
    return buf.subarray(start, end).toString('utf8');
  }
  return undefined;
}
