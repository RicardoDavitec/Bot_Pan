/** Reescreve <span> do modelo MaintenanceTag para Text do React Native. */
module.exports = function spanParaText({ types: t }) {
  return {
    name: 'span-para-text',
    visitor: {
      Program: {
        enter(caminho) {
          let temSpan = false;
          caminho.traverse({
            JSXOpeningElement(abertura) {
              const nome = abertura.node.name;
              if (nome.type === 'JSXIdentifier' && nome.name === 'span') temSpan = true;
            },
          });
          if (!temSpan) return;

          const corpo = caminho.node.body;
          const existente = corpo.find(
            (no) => no.type === 'ImportDeclaration' && no.source.value === 'react-native',
          );
          const specifier = t.importSpecifier(t.identifier('Text'), t.identifier('Text'));
          if (!existente) {
            corpo.unshift(t.importDeclaration([specifier], t.stringLiteral('react-native')));
            return;
          }
          const jaTem = existente.specifiers.some(
            (item) =>
              item.type === 'ImportSpecifier' &&
              item.imported.type === 'Identifier' &&
              item.imported.name === 'Text',
          );
          if (!jaTem) existente.specifiers.push(specifier);
        },
      },
      JSXOpeningElement(caminho) {
        const nome = caminho.node.name;
        if (nome.type === 'JSXIdentifier' && nome.name === 'span') nome.name = 'Text';
      },
      JSXClosingElement(caminho) {
        const nome = caminho.node.name;
        if (nome.type === 'JSXIdentifier' && nome.name === 'span') nome.name = 'Text';
      },
    },
  };
};
