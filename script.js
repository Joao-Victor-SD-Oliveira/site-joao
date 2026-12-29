// Tudo o que se mexe na página. JavaScript puro, sem bibliotecas.
const raiz = document.documentElement;
const anima = raiz.classList.contains("anima"); // falso para quem pediu menos movimento no aparelho
const estreito = matchMedia("(max-width: 900px)");
const el = (id) => document.getElementById(id);
const todos = (seletor, dentro = document) => [...dentro.querySelectorAll(seletor)];
const pausa = (ms) => new Promise((fim) => setTimeout(fim, ms));

// Espera um elemento aparecer na tela.
const naTela = (e) =>
  new Promise((fim) => {
    const olho = new IntersectionObserver(
      (itens) => {
        if (!itens.some((i) => i.isIntersecting)) return;
        olho.disconnect();
        fim();
      },
      { threshold: 0.5 }
    );
    olho.observe(e);
  });

/* ---------- Saudação conforme a hora de quem visita ---------- */
const saudacao = { dia: "Bom dia", tarde: "Boa tarde", noite: "Boa noite" }[raiz.dataset.periodo];
el("ola").textContent = `${saudacao}!`;
el("tchau").textContent = `Obrigado pela visita e ${saudacao.toLowerCase()}.`;

/* ---------- Modo claro e modo escuro ---------- */
const botaoTema = document.querySelector(".tema");

function vestir(tema) {
  raiz.dataset.tema = tema;
  botaoTema.setAttribute("aria-label", tema === "escuro" ? "Mudar para o modo claro" : "Mudar para o modo escuro");
  document.querySelector('meta[name="theme-color"]').content = tema === "escuro" ? "#0f1b29" : "#ffffff";
}
vestir(raiz.dataset.tema);

botaoTema.addEventListener("click", () => {
  const tema = raiz.dataset.tema === "escuro" ? "claro" : "escuro";
  try { localStorage.setItem("tema", tema); } catch {}
  if (!anima || !document.startViewTransition) return vestir(tema);

  // O tema novo se abre em círculo a partir do botão.
  const b = botaoTema.getBoundingClientRect();
  const x = b.left + b.width / 2, y = b.top + b.height / 2;
  const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  raiz.classList.add("trocando");
  const troca = document.startViewTransition(() => vestir(tema));
  troca.ready.then(() =>
    raiz.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "cubic-bezier(.65, 0, .35, 1)", pseudoElement: "::view-transition-new(root)" }
    )
  ).catch(() => {});
  troca.finished.finally(() => raiz.classList.remove("trocando"));
});

/* ---------- Menu do celular ---------- */
const botaoMenu = document.querySelector(".menu");

function abrirMenu(aberto) {
  botaoMenu.setAttribute("aria-expanded", aberto);
  botaoMenu.setAttribute("aria-label", aberto ? "Fechar o menu" : "Abrir o menu");
}
botaoMenu.addEventListener("click", () => abrirMenu(botaoMenu.getAttribute("aria-expanded") === "false"));
document.querySelector("nav").addEventListener("click", (e) => { if (e.target.closest("a")) abrirMenu(false); });
document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".topo")) abrirMenu(false); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || botaoMenu.getAttribute("aria-expanded") === "false") return;
  abrirMenu(false);
  botaoMenu.focus();
});

/* ---------- O que acompanha a rolagem: topo, menu e linhas de progresso ---------- */
const topo = document.querySelector(".topo");
const marcador = document.querySelector(".marcador");
const links = todos("nav a");
const secoes = todos("main > section, footer");
const progressos = todos("[data-progresso]");
let linkAtual;

function aoRolar() {
  const caixas = progressos.map((e) => e.getBoundingClientRect());
  const noFim = scrollY + innerHeight >= raiz.scrollHeight - 4;
  const atual = noFim ? secoes.at(-1) : secoes.findLast((s) => s.getBoundingClientRect().top < innerHeight * 0.4);
  const link = links.find((a) => a.hash === `#${atual?.id}`);

  topo.classList.toggle("rolou", scrollY > 8);
  progressos.forEach((e, i) => {
    const andou = (innerHeight * 0.64 - caixas[i].top) / caixas[i].height;
    const p = Math.min(1, Math.max(0, andou)).toFixed(estreito.matches ? 2 : 3);
    if (e.dataset.progresso !== p) e.style.setProperty("--p", (e.dataset.progresso = p)); // só grava quando muda
  });
  if (link === linkAtual) return;
  linkAtual = link;
  for (const a of links) a === link ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current");
  marcador.style.opacity = link ? 1 : 0;
  if (link) {
    marcador.style.setProperty("--x", `${link.offsetLeft}px`);
    marcador.style.setProperty("--l", link.offsetWidth);
  }
}
let pedido = 0;
const agendar = () => { pedido ||= requestAnimationFrame(() => { pedido = 0; aoRolar(); }); };
addEventListener("scroll", agendar, { passive: true });
const remedir = () => { linkAtual = null; agendar(); };
addEventListener("resize", remedir);
document.fonts.ready.then(remedir);

/* ---------- Blocos que aparecem quando chegam à tela ---------- */
const vigia = new IntersectionObserver(
  (itens) => {
    for (const { isIntersecting, target } of itens) {
      if (!isIntersecting) continue;
      target.classList.add("visto");
      vigia.unobserve(target);
    }
  },
  { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
);
todos(".ver, .fase, .horizonte").forEach((e) => vigia.observe(e));

/* ---------- Foto que inclina e luz que segue o mouse ---------- */
if (anima && matchMedia("(hover: hover)").matches) {
  const retrato = document.querySelector(".retrato");
  const foto = retrato.querySelector(".moldura");
  retrato.addEventListener("pointermove", (e) => {
    const r = retrato.getBoundingClientRect();
    const x = (e.clientX - r.left) / foto.offsetWidth;
    const y = Math.min(1, Math.max(0, (e.clientY - r.top - foto.offsetTop) / foto.offsetHeight));
    retrato.style.cssText = `--rx: ${(0.5 - y) * 10}; --ry: ${(x - 0.5) * 12}; --mx: ${x * 100}%; --my: ${y * 100}%`;
  });
  retrato.addEventListener("pointerleave", () => (retrato.style.cssText = ""));

  for (const cartao of todos(".cartao")) {
    cartao.addEventListener("pointermove", (e) => {
      const r = cartao.getBoundingClientRect();
      cartao.style.setProperty("--mx", `${e.clientX - r.left}px`);
      cartao.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  }
}

/* ---------- Fios: curvas que ligam um elemento a outro ---------- */

// Posição de um elemento dentro do bloco, sem contar animações em andamento.
function caixa(e, bloco) {
  const c = { x: 0, y: 0, l: e.offsetWidth, a: e.offsetHeight };
  while (e && e !== bloco) {
    const pai = e.offsetParent;
    c.x += e.offsetLeft + (pai === bloco ? 0 : pai.clientLeft); // clientLeft é a borda
    c.y += e.offsetTop + (pai === bloco ? 0 : pai.clientTop);
    e = pai;
  }
  return c;
}

function desenho(bloco, de, para) {
  const a = caixa(de, bloco);
  const y1 = a.y + a.a / 2;
  if (!para) {
    // Ponta solta: a nota não tem par do outro lado.
    const direita = a.x < bloco.offsetWidth / 2;
    const x = direita ? a.x + a.l : a.x;
    const haste = estreito.matches ? 6 : 14;
    return direita ? `M${x} ${y1}h${haste}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0` : `M${x} ${y1}h-${haste}a3 3 0 1 0 -6 0a3 3 0 1 0 6 0`;
  }
  const b = caixa(para, bloco);
  const y2 = b.y + b.a / 2;
  if (estreito.matches && bloco.matches(".fase")) {
    // No celular os assuntos ficam embaixo: o fio sai da linha principal e entra de lado.
    const x = caixa(de.querySelector(".num"), bloco).x + de.querySelector(".num").offsetWidth / 2;
    return `M${x} ${y2 - 16}Q${x} ${y2} ${x + 16} ${y2}H${b.x}`;
  }
  const direita = b.x > a.x;
  const x1 = direita ? a.x + a.l : a.x;
  const x2 = direita ? b.x : b.x + b.l;
  const meio = (x1 + x2) / 2;
  return `M${x1} ${y1}C${meio} ${y1} ${meio} ${y2} ${x2} ${y2}`;
}

// Prepara um bloco para receber fios e refaz as curvas quando algo muda de tamanho.
function fiacao(bloco) {
  const svg = bloco.querySelector(".fios");
  const fios = [];
  const medidor = new ResizeObserver(() => {
    for (const f of fios) f.fio.setAttribute("d", desenho(bloco, f.de, f.para));
  });
  [bloco, ...todos(".lado", bloco)].forEach((e) => medidor.observe(e));
  return {
    ligar(de, para, classe = "") {
      const fio = document.createElementNS("http://www.w3.org/2000/svg", "path");
      fio.setAttribute("d", desenho(bloco, de, para));
      fio.setAttribute("pathLength", 1);
      fio.setAttribute("class", classe);
      svg.append(fio);
      fios.push({ fio, de, para });
      return fio;
    },
  };
}

/* ---------- Demonstração: planilha x XML ---------- */
const planilha = [[4101, "Entrada"], [4102, "Saída"], [4103, "Entrada"], [4104, "Saída"], [4105, "Entrada"], [4106, "Saída"]];
const xmls = [[4103, "Entrada"], [4101, "Entrada"], [4119, "Entrada"], [4106, "Saída"], [4102, "Saída"], [4105, "Saída"]];
const notas = (lista) => lista.map(([nota, pasta]) => ({ nota, pasta }));

function listar(id, lista) {
  el(id).replaceChildren(
    ...lista.map(({ nota, pasta }, i) => {
      const li = document.createElement("li");
      li.dataset.nota = nota;
      li.style.setProperty("--i", i);
      for (const textContent of [nota, pasta]) li.append(Object.assign(document.createElement("span"), { textContent }));
      return li;
    })
  );
}

async function conferir() {
  const { ligar } = fiacao(document.querySelector(".demo-listas"));
  const r = comparar(notas(planilha), notas(xmls));
  const problemas = [...r.ausentes, ...r.aMais, ...r.pastaErrada];
  for (const nota of [...planilha.map(([n]) => n), ...r.aMais]) {
    const [de, para] = ["planilha", "xmls"].map((id) => el(id).querySelector(`[data-nota="${nota}"]`)).filter(Boolean);
    const situacao = problemas.includes(nota) ? "erro" : "certo";
    const fio = ligar(de, para, situacao);
    de.classList.add(situacao);
    if (anima) {
      fio.animate({ strokeDashoffset: [1, 0] }, { duration: 420, easing: "ease-in-out" });
      await pausa(para ? 260 : 200);
    }
    para?.classList.add(situacao);
  }
  el("resultado").textContent =
    `Falta o XML da nota ${r.ausentes}. A nota ${r.aMais} não está na planilha. A nota ${r.pastaErrada} está na pasta errada.`;
  if (anima) el("resultado").animate({ opacity: [0, 1] }, 400);
}

listar("planilha", notas(planilha));
listar("xmls", notas(xmls));
naTela(document.querySelector(".demo-listas")).then(() => pausa(anima ? Math.max(250, 1900 - performance.now()) : 0)).then(conferir);

/* ---------- Projetos: o caminho dos dados em cada cartão ---------- */
for (const fluxo of todos(".fluxo")) {
  const { ligar } = fiacao(fluxo);
  const no = (nome) => fluxo.querySelector(`[data-no="${nome}"]`);
  const pulsos = {};
  const caminhos = fluxo.dataset.caminhos.split(";").map((c) => c.trim().split(">").map((parte) => parte.split("+")));
  for (const [entradas, [meio], [saida]] of caminhos) {
    for (const [de, para] of [...entradas.map((e) => [e, meio]), [meio, saida]]) {
      if (pulsos[de + para]) continue;
      ligar(no(de), no(para));
      pulsos[de + para] = ligar(no(de), no(para), "pulso");
    }
  }
  const correr = (de, para) =>
    pulsos[de + para].animate({ strokeDashoffset: [0.3, -1] }, { duration: 850, easing: "ease-in-out" }).finished;

  (async () => {
    for (let i = 0; anima; i++) {
      await naTela(fluxo);
      const [entradas, [meio], [saida]] = caminhos[i % caminhos.length];
      entradas.forEach((e) => no(e).classList.add("aceso"));
      await Promise.all(entradas.map((e) => correr(e, meio)));
      no(meio).classList.add("aceso");
      await correr(meio, saida);
      no(saida).classList.add("aceso");
      await pausa(1300);
      todos(".aceso", fluxo).forEach((e) => e.classList.remove("aceso"));
      await pausa(350);
    }
  })();
}

/* ---------- Roadmap: um fio da fase até cada assunto ---------- */
for (const fase of todos(".fase")) {
  const { ligar } = fiacao(fase);
  let ordem = 0;
  for (const lado of todos(".lado", fase)) {
    if (!estreito.matches) ordem = 0; // no celular é uma lista só, em sequência
    todos(".assunto", lado).forEach((assunto) => {
      const i = ordem++;
      const fio = ligar(fase.querySelector(".no"), assunto);
      for (const e of [assunto, fio]) e.style.setProperty("--i", i);
      assunto.addEventListener("pointerenter", () => fio.classList.add("ativo"));
      assunto.addEventListener("pointerleave", () => fio.classList.remove("ativo"));
    });
  }
}

/* ---------- Sobre mim: o texto acende conforme a leitura ---------- */
if (anima) {
  const historia = document.querySelector(".historia");
  const leitor = document.createTreeWalker(historia, NodeFilter.SHOW_TEXT);
  const textos = [];
  while (leitor.nextNode()) if (leitor.currentNode.parentElement.closest("p")) textos.push(leitor.currentNode);
  for (const t of textos) {
    t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map((parte) =>
      parte.trim() ? Object.assign(document.createElement("span"), { textContent: parte }) : parte
    ));
  }
  todos("p span", historia).forEach((palavra, i, { length }) => palavra.style.setProperty("--i", (i / length).toFixed(3)));
}

/* ---------- Contato: copiar o e-mail ---------- */
el("copiar").addEventListener("click", async ({ currentTarget: botao }) => {
  const email = document.querySelector(".email a");
  try {
    await navigator.clipboard.writeText(email.textContent);
    botao.textContent = "E-mail copiado";
  } catch {
    getSelection().selectAllChildren(email);
    botao.textContent = "E-mail selecionado";
  }
  await pausa(2200);
  botao.textContent = "Copiar e-mail";
});

aoRolar();
window.pronto = true;
