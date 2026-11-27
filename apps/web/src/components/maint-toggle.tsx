import { useState } from 'react';

const CHAVE = 'exibir-codigo-manutencao';

export function lerExibirCodigos(): boolean {
  return localStorage.getItem(CHAVE) === '1';
}

export function gravarExibirCodigos(ligado: boolean) {
  localStorage.setItem(CHAVE, ligado ? '1' : '0');
  document.body.classList.toggle('exibir-codigos-manutencao', ligado);
}

export function aplicarExibicaoCodigos() {
  document.body.classList.toggle('exibir-codigos-manutencao', lerExibirCodigos());
}

export function MaintToggle() {
  const [ligado, setLigado] = useState(lerExibirCodigos);

  return (
    <label className="bool-check maint-toggle" htmlFor="exibir-codigo-manutencao">
      <input
        id="exibir-codigo-manutencao"
        className="bool-check-input"
        type="checkbox"
        checked={ligado}
        onChange={(evento) => {
          gravarExibirCodigos(evento.target.checked);
          setLigado(evento.target.checked);
        }}
      />
      <span className="bool-check-text">
        <span className="bool-check-label">
          Exibir código de identificação para manutenção nos elementos do sistema.
        </span>
      </span>
    </label>
  );
}
