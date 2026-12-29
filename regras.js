// Regras da conferência, separadas da tela para poderem ser testadas (veja teste.js).

// Devolve as notas que faltam, as que sobram e as que estão na pasta errada.
function comparar(planilha, xmls) {
  const pastaDoXml = new Map(xmls.map((x) => [x.nota, x.pasta]));
  const notasDaPlanilha = new Set(planilha.map((p) => p.nota));
  return {
    ausentes: planilha.filter((p) => !pastaDoXml.has(p.nota)).map((p) => p.nota),
    aMais: xmls.filter((x) => !notasDaPlanilha.has(x.nota)).map((x) => x.nota),
    pastaErrada: planilha
      .filter((p) => pastaDoXml.has(p.nota) && pastaDoXml.get(p.nota) !== p.pasta)
      .map((p) => p.nota),
  };
}

if (typeof module !== "undefined") module.exports = { comparar };
