import { Injectable, Logger } from '@nestjs/common';
import { ConfigAdminService } from '../../admin/config.service';
import { PrismaService } from '../../prisma/prisma.service';
import { SamuSigsProxyService } from './samu-sigs-proxy.service';

export type SigsCadastroFields = {
  matricula: string;
  displayName: string;
  name: string;
  cpf: string | null;
  phone: string | null;
  cep: string | null;
  street: string | null;
  number: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
};

type SearchItem = {
  matricula: number;
  displayName: string;
  nome?: string | null;
  cpf: string | null;
};

type SearchResult = {
  items: SearchItem[];
  total: number;
  tooMany?: boolean;
};

type ProfileRow = SearchItem & {
  telefone?: string | null;
  cep?: string | null;
  logradouro?: string | null;
  nr?: string | null;
  bairro?: string | null;
  cidade?: string | null;
  uf?: string | null;
};

export type SigsCadastroLookup =
  | { mode: 'cpf'; fields: SigsCadastroFields }
  | { mode: 'choose'; candidates: SigsCadastroFields[] }
  | { mode: 'none' };

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
    }
  }
  return rows[a.length][b.length];
}

function similarity(left: string, right: string): number {
  const a = fold(left);
  const b = fold(right);
  if (!a || !b) return 0;
  if (a === b) return 1;
  const distance = levenshtein(a, b);
  const ratio = 1 - distance / Math.max(a.length, b.length);
  const aTokens = new Set(a.split(' '));
  const bTokens = new Set(b.split(' '));
  let shared = 0;
  for (const token of aTokens) if (bTokens.has(token)) shared += 1;
  const jaccard = shared / new Set([...aTokens, ...bTokens]).size;
  return ratio * 0.65 + jaccard * 0.35;
}

function toFields(profile: ProfileRow): SigsCadastroFields {
  const nome = (profile.nome ?? profile.displayName ?? '').replace(/^NS:\s*/i, '').trim();
  const phone = profile.telefone?.replace(/\D/g, '') || null;
  return {
    matricula: String(profile.matricula),
    displayName: profile.displayName || nome,
    name: nome,
    cpf: profile.cpf?.replace(/\D/g, '') || null,
    phone: phone || null,
    cep: profile.cep?.replace(/\D/g, '') || null,
    street: profile.logradouro?.trim() || null,
    number: profile.nr?.trim() || null,
    neighborhood: profile.bairro?.trim() || null,
    city: profile.cidade?.trim() || null,
    state: profile.uf?.trim().slice(0, 2).toUpperCase() || null,
  };
}

@Injectable()
export class SigsCadastroImportService {
  private readonly logger = new Logger(SigsCadastroImportService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: ConfigAdminService,
    private readonly sigs: SamuSigsProxyService,
  ) {}

  async importIfEnabled(userId: string): Promise<void> {
    if (this.settings.read().importSigsCadastroEnabled !== true) return;
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, cpf: true, sigsCadastroImportedAt: true },
    });
    if (!user || user.sigsCadastroImportedAt) return;

    try {
      const found = await this.findSigsByCpf(user.cpf);
      if (found) await this.applyFields(userId, found);
      await this.prisma.user.update({
        where: { id: userId },
        data: { sigsCadastroImportedAt: new Date() },
      });
    } catch (error) {
      this.logger.warn(
        `Importacao SIGS adiada para ${userId}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async lookupForUser(userId: string): Promise<SigsCadastroLookup> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { cpf: true, name: true },
    });
    if (!user) return { mode: 'none' };

    const byCpf = await this.findSigsByCpf(user.cpf);
    if (byCpf) return { mode: 'cpf', fields: byCpf };

    const candidates = await this.fuzzyByName(user.name);
    if (candidates.length === 0) return { mode: 'none' };
    return { mode: 'choose', candidates };
  }

  private async findSigsByCpf(cpf: string | null): Promise<SigsCadastroFields | null> {
    const digits = (cpf ?? '').replace(/\D/g, '');
    if (digits.length !== 11) return null;
    const result = await this.sigs.search({ type: 'cpf', q: digits, op: 'eq' });
    const items = (result as SearchResult).items ?? [];
    const first = items[0];
    if (!first) return null;
    const profile = await this.sigs.profile(String(first.matricula));
    return toFields((profile ?? first) as ProfileRow);
  }

  private async fuzzyByName(name: string): Promise<SigsCadastroFields[]> {
    const tokens = fold(name)
      .split(' ')
      .filter((token) => token.length >= 3)
      .sort((a, b) => b.length - a.length);
    const seen = new Map<number, SearchItem>();
    for (const token of tokens.slice(0, 2)) {
      const result = (await this.sigs.search({
        type: 'nome',
        q: token,
        op: 'contains',
      })) as SearchResult;
      for (const item of result.items ?? []) seen.set(item.matricula, item);
      if ((result.items ?? []).length > 0 && !result.tooMany) break;
    }

    const ranked = [...seen.values()]
      .map((item) => ({ item, score: similarity(name, item.nome || item.displayName) }))
      .filter((row) => row.score >= 0.42)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    const fields: SigsCadastroFields[] = [];
    for (const row of ranked) {
      const profile = await this.sigs.profile(String(row.item.matricula));
      fields.push(toFields((profile ?? row.item) as ProfileRow));
    }
    return fields;
  }

  private async applyFields(userId: string, fields: SigsCadastroFields) {
    const current = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!current) return;
    const fill = (currentValue: string | null, incoming: string | null) =>
      currentValue?.trim() ? undefined : incoming || undefined;

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        phone: fill(current.phone, fields.phone),
        cep: fill(current.cep, fields.cep),
        street: fill(current.street, fields.street),
        number: fill(current.number, fields.number),
        neighborhood: fill(current.neighborhood, fields.neighborhood),
        city: fill(current.city, fields.city),
        state: fill(current.state, fields.state),
        sigsMatricula: current.sigsMatricula?.trim() ? undefined : fields.matricula,
      },
    });
  }
}
