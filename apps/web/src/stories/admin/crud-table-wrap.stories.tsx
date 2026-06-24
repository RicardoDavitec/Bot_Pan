import type { Meta, StoryObj } from '@storybook/react';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';

const wideColumns = [
  'Nome',
  'Email',
  'CPF',
  'Telefone',
  'Perfil',
  'Status',
  'Origem',
  'Usuario vinculado',
  'Justificativa',
  'Acoes',
];

function DemoEditableTable({ rows = 35 }: { rows?: number }) {
  return (
    <CrudTableWrap>
      <table className="crud-table-editable">
        <thead>
          <tr>
            {wideColumns.map((label) => (
              <th key={label} className={label === 'Acoes' ? 'acoes-col' : undefined}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, index) => (
            <tr key={index}>
              <td className="cell-name">
                <input defaultValue={`Usuario demo scroll ${String(index + 1).padStart(2, '0')} Silva Santos`} />
              </td>
              <td className="cell-email">
                <input defaultValue={`usuario.demo.${index + 1}.scroll@instituicao.exemplo.br`} />
              </td>
              <td className="cell-cpf">
                <input defaultValue={String(90000000000 + index)} />
              </td>
              <td className="cell-phone">
                <input defaultValue={`1699${String(100000 + index).slice(-7)}`} />
              </td>
              <td className="cell-profile">
                <select defaultValue="USER">
                  <option value="USER">Usuario padrao</option>
                  <option value="ADMIN_PANICO">Admin Panico</option>
                </select>
              </td>
              <td className="cell-status">
                <select defaultValue="ACTIVE">
                  <option value="ACTIVE">Ativa</option>
                  <option value="PENDING">Pendente</option>
                </select>
              </td>
              <td className="muted">ASSISTED_PANEL</td>
              <td className="cell-linked-user muted">Sem vinculo</td>
              <td className="muted">-</td>
              <td className="acoes-col">
                <div className="row">
                  <button className="btn btn-sm btn-primary" type="button">
                    Salvar
                  </button>
                  <button className="btn btn-sm btn-danger" type="button">
                    Excluir
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </CrudTableWrap>
  );
}

function DemoDataTable({ rows = 24 }: { rows?: number }) {
  return (
    <CrudTableWrap>
      <table className="data-table">
        <thead>
          <tr>
            <th>Versao</th>
            <th>Build</th>
            <th>Variante</th>
            <th>Publicado</th>
            <th>Fonte</th>
            <th>Tamanho</th>
            <th>SHA256</th>
            <th>Acoes</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, index) => (
            <tr key={index}>
              <td>{`2.${String(index).padStart(2, '0')}`}</td>
              <td>{40 + index}</td>
              <td>{index % 2 === 0 ? 'vitaguard' : 'mainline'}</td>
              <td>{index % 3 === 0 ? 'Nao' : 'Sim'}</td>
              <td>PANEL_UPLOAD</td>
              <td>{`${(27 + index * 0.1).toFixed(1)} MB`}</td>
              <td className="mono crud-token-cell">{`${String(index).padStart(64, 'a')}`}</td>
              <td className="table-actions">
                <button className="btn btn-sm" type="button">
                  Baixar
                </button>
                <button className="btn btn-sm btn-danger" type="button">
                  Excluir
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </CrudTableWrap>
  );
}

const meta = {
  title: 'Admin/CRUD/TabelaScroll',
  component: DemoEditableTable,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Demonstracao isolada do CrudTableWrap: linhas compactas, cabecalho fixo, area de scroll limitada e barra horizontal espelhada (sticky).',
      },
    },
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="admin-shell">
        <main className="admin-main">
          <section className="card stack">
            <p className="card-title">Preview — ergonomia de tabelas CRUD</p>
            <p className="muted small">
              Role verticalmente dentro da tabela e use a barra horizontal inferior (espelhada) sem ir ate o fim da lista.
            </p>
            <Story />
          </section>
        </main>
      </div>
    ),
  ],
} satisfies Meta<typeof DemoEditableTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const EdicaoInlineListaLonga: Story = {
  render: () => <DemoEditableTable rows={40} />,
};

export const DistribuicaoApkListaLonga: Story = {
  render: () => <DemoDataTable rows={28} />,
  parameters: {
    docs: {
      description: {
        story: 'Padrao data-table (Distribuicao / Portal) com colunas largas e acoes.',
      },
    },
  },
};
