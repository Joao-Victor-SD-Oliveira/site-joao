// Rode com: node teste.js
const assert = require("node:assert");
const { comparar } = require("./regras.js");

assert.deepStrictEqual(
  comparar(
    [{ nota: 1, pasta: "Entrada" }, { nota: 2, pasta: "Saída" }, { nota: 3, pasta: "Entrada" }],
    [{ nota: 9, pasta: "Saída" }, { nota: 2, pasta: "Entrada" }, { nota: 1, pasta: "Entrada" }]
  ),
  { ausentes: [3], aMais: [9], pastaErrada: [2] }
);
console.log("ok");
