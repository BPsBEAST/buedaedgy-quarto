# Nexo · buedaedgy.
Jogo original de estratégia por atributos para dois jogadores, criado no repositório buedaedgy-quarto.

## Jogar
Abre `index.html` ou, recomendado, executa `python3 -m http.server 8000` e abre http://localhost:8000. Não requer build, frameworks, bases de dados nem chaves. A fonte e os ícones da marca são locais.

- Local: dois jogadores no mesmo dispositivo ou computador (Fácil, Normal, Difícil).
- Online: previsto para integração futura no OS; não simula nem anuncia uma sala funcional.
- Dados: estatísticas e retoma locais; sem login autónomo.

## Regras
Numa grelha 5×5, utiliza as 24 peças com três formas e dois materiais, alturas e núcleos. Cada turno de oferta apresenta duas opções; o outro jogador escolhe uma, coloca-a numa posição livre e apresenta as próximas opções. A opção não usada regressa à reserva. Se sobrar uma peça, oferece apenas essa. Ganha quem completar quatro peças contíguas em linha horizontal, vertical ou diagonal que partilhem pelo menos dois atributos. Se não existir linha vencedora e a reserva se esgotar, empate. O motor valida as ações e deteta a vitória automaticamente.

## Testes
`node tests/engine.test.cjs` — motor, ações inválidas, combinações, bots, partidas completas e replay.
`python tests/ui.py` — requer Playwright e Chromium; variável CHROMIUM permite definir o executável. Executar na raiz do repo.

## Estrutura
- engine.js: regras puras, histórico, replay e IA.
- game.js: interface, persistência e fluxo de partida.
- style.css, motion.js: sistema visual comum e controlos.
- fonts/, favicon.ico, apple-touch-icon.png: recursos do OS de origem.
- GAME_SPEC.md e STATUS.md: decisões e estado.

Sem alteração ou publicação no OS até aprovação explícita.
