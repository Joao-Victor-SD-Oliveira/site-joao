# Site pessoal de João Victor Oliveira

No ar em https://joao-victor-oliveira.vercel.app

Página única em HTML, CSS e JavaScript, sem framework e sem etapa de build.

- `index.html`: conteúdo
- `style.css`: visual, com o modo claro e o modo escuro no começo do arquivo
- `script.js`: saudação, troca de tema, animações e roadmap
- `regras.js`: regras da conferência de notas, com dados fictícios
- `teste.js`: teste das regras (`node teste.js`)

## Ver no computador

`python3 -m http.server 8000` e abra http://localhost:8000.

A saudação e o sol ou a lua seguem o relógio de quem visita. Para ver outra hora, use `?hora=8`, `?hora=15` ou `?hora=21` no fim do endereço.

## Mudar o roadmap

Cada fase é um `<li class="fase">` e cada assunto é um `<li class="assunto">` no `index.html`. Copie uma linha, troque o texto e o ícone (a lista de ícones fica no começo do `<body>`). Os fios se ajustam sozinhos. Em `--n` vai o número de assuntos do lado mais cheio.
