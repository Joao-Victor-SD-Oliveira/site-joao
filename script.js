// Demonstração com dados fictícios: compara as notas da planilha com os XML das pastas.

// Devolve o que falta, o que sobra e o que está na pasta errada.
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

// Cria seis notas e sorteia uma ausente, uma a mais e uma na pasta errada.
function criarLote() {
  const inicio = 1000 + Math.floor(Math.random() * 8000);
  const planilha = Array.from({ length: 6 }, (_, i) => ({
    nota: inicio + i,
    pasta: Math.random() < 0.5 ? "Entrada" : "Saída",
  }));
  const ausente = Math.floor(Math.random() * 6);
  const trocada = (ausente + 1 + Math.floor(Math.random() * 5)) % 6;
  const xmls = planilha
    .map((p, i) => (i === trocada ? { nota: p.nota, pasta: p.pasta === "Entrada" ? "Saída" : "Entrada" } : { ...p }))
    .filter((_, i) => i !== ausente);
  xmls.push({ nota: inicio + 6 + Math.floor(Math.random() * 20), pasta: "Entrada" });
  return { planilha, xmls };
}

if (typeof document !== "undefined") {
  const el = (id) => document.getElementById(id);
  let lote;

  function desenhar(id, notas, problemas) {
    el(id).replaceChildren(
      ...notas.map(({ nota, pasta }) => {
        const li = document.createElement("li");
        li.append(Object.assign(document.createElement("span"), { textContent: nota }));
        li.append(Object.assign(document.createElement("span"), { textContent: pasta }));
        if (problemas) li.className = problemas.includes(nota) ? "erro" : "ok";
        return li;
      })
    );
  }

  function novoLote() {
    lote = criarLote();
    desenhar("planilha", lote.planilha);
    desenhar("xmls", lote.xmls);
    el("resultado").textContent = "Seis notas na planilha. Todas têm XML na pasta certa?";
  }

  el("conferir").addEventListener("click", () => {
    const r = comparar(lote.planilha, lote.xmls);
    const problemas = [...r.ausentes, ...r.aMais, ...r.pastaErrada];
    desenhar("planilha", lote.planilha, problemas);
    desenhar("xmls", lote.xmls, problemas);
    el("resultado").textContent =
      `Falta o XML da nota ${r.ausentes}. A nota ${r.aMais} não está na planilha. A nota ${r.pastaErrada} está na pasta errada.`;
  });
  el("outro").addEventListener("click", novoLote);
  novoLote();
}

if (typeof module !== "undefined") module.exports = { comparar, criarLote };
