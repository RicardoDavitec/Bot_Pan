# Scripts de manutenção por código

Python 3, só biblioteca padrão. Funcionam em Linux e em Windows.

O registro é um JSON do projeto, fora do template. Caminho sugerido: `.glpi/manutencao/registro-codigos.json`. A escala e o histórico do produto ficam na mesma pasta. `bootstrap-into.sh` e `upgrade-into.sh` não sobrescrevem `.glpi/manutencao/`. No Windows, `upgrade-into.sh` roda no Git Bash ou no WSL.

```json
{
  "itens": [
    {
      "codigo": "ppain1",
      "caminho": "painel.html",
      "descricao": "Painel inicial",
      "aposentado": false
    }
  ]
}
```

`codigo` segue `^[pqjmec][a-z]{2,4}[0-9]{1,2}$`. `caminho` é relativo à raiz do projeto e precisa existir, salvo quando `aposentado` é `true`. Código repetido, inclusive aposentado, é recusado.

## Comandos

```bash
python3 scripts/manutencao/varrer_codigos.py .
python3 scripts/manutencao/inventar_candidatos.py .
python3 scripts/manutencao/validar_registro.py registro-codigos.json --raiz .
python3 scripts/manutencao/gerar_tabela.py registro-codigos.json --saida tabela-mapeamento.md
python3 scripts/manutencao/conferir_colocacao.py .
scripts/manutencao/manutencao.sh varrer .
scripts/manutencao/manutencao.sh inventar .
scripts/manutencao/manutencao.sh colocar .
python3 -m unittest discover -s scripts/manutencao/testes -v
```

No Windows:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/manutencao/manutencao.ps1 varrer .
```

`-ExecutionPolicy Bypass` vale só para esse processo, quando a política local recusa o arquivo. O script procura `python3` e, se faltar, `python`. Sem os dois, a mensagem é: `Python 3 nao encontrado. Instale Python 3 e tente de novo.`

`varrer_codigos.py` lista `data-maint-id` (aspas ou JSX) e `comCodigo('…')` em arquivos de texto. Não entra em `.git` nem segue link.

`inventar_candidatos.py` percorre o projeto **sem** exigir tag prévia: `*-page`/`*-layout`, `<form`, `ConfigWindow` e dialogos. Sugere códigos que ainda não estão no registro. Não grava o JSON do produto (o mapeador confirma). Serve ao layout `apps/web` do SAMU e do Bot_Pan.

`conferir_colocacao.py` lê HTML, TSX, JSX e Vue. Exige a classe `elemento` e um `span.maint-tag` com o mesmo código. No bloco comum, o span é o primeiro filho (logo depois de `legend`, no fieldset). Em `elemento-painel` e `elemento-casca`, o span fica na casca. Espaço dentro do span é erro: o espaço antes do código vem do CSS. Termina com código 1 quando há erro.

## Migração de legado

O template não tem telas. O migrador não inventa código nem lê planilha.

A entrada é um JSON na mesma forma do registro, ou a pasta do projeto se os elementos já tiverem `data-maint-id`. A saída mescla em `.glpi/manutencao/registro-codigos.json`.

- Código que já está no destino permanece, com o caminho que já tinha.
- Código novo entra só se o formato for válido e o caminho existir, salvo aposentado.
- Sem `--apply`, o comando só mostra o que mudaria.
- Escala (`.glpi/manutencao/escala.json`) e histórico (`.glpi/manutencao/historico/`) não são gravados por este comando.

```bash
python3 scripts/manutencao/migrar_legado.py --origem mapa.json --destino .glpi/manutencao/registro-codigos.json --raiz .
python3 scripts/manutencao/migrar_legado.py --origem mapa.json --destino .glpi/manutencao/registro-codigos.json --raiz . --apply
```

`varrer_codigos.py` termina com código 2 se a pasta não existe. `validar_registro.py` termina com código 1 quando há erro e escreve a mensagem na saída de erro. `gerar_tabela.py` só confere se o JSON está bem formado; a checagem de código, duplicidade e caminho fica com `validar_registro.py`, que deve passar antes de publicar a tabela.
