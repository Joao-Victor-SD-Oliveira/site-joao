// Rode com: node teste.js
const assert = require("node:assert");
const { comparar, criarLote } = require("./script.js");

assert.deepStrictEqual(
  comparar(
    [{ nota: 1, pasta: "Entrada" }, { nota: 2, pasta: "Saída" }, { nota: 3, pasta: "Entrada" }],
    [{ nota: 1, pasta: "Entrada" }, { nota: 2, pasta: "Entrada" }, { nota: 9, pasta: "Saída" }]
  ),
  { ausentes: [3], aMais: [9], pastaErrada: [2] }
);
for (let i = 0; i < 1000; i++) {
  const { planilha, xmls } = criarLote();
  const r = comparar(planilha, xmls);
  assert.deepStrictEqual([r.ausentes.length, r.aMais.length, r.pastaErrada.length], [1, 1, 1]);
}
console.log("ok");
