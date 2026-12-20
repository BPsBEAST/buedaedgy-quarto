# Nexo · 20/12/2026
Repo: BPsBEAST/buedaedgy-quarto · main · v0.1.0 · desenvolvimento/testes. Versão no OS: nenhuma.

## Retomar
- Primeira implementação original de estratégia por atributos, local 1v1 e CPU em três dificuldades.
- UI baseada em docs/GAME_UI_STANDARD.md, Wordle, Damas e os.css. Fonte, favicon, Apple Touch Icon e card tracking do OS reutilizados. Peças e regras próprias.
- Próximo: validar UI em Chromium e em equipamentos reais, recolher aprovação de Pinto, preparar pacote versionado e backend autoritativo para online. Sem login próprio.

## Verificação
- node --check engine.js, game.js, motion.js: passou.
- node tests/engine.test.cjs: passou (28 linhas, validação, 12 partidas completas, replay e três níveis).
- tests/ui.py: preparado para 1440×900, 390×844, 320×667 e 844×390. Execução tentada, mas Chromium não arrancou: binário /usr/lib/chromium/chromium indisponível. Validação visual e interação real pendentes.
- Estatísticas locais, sem resultados de conta. Online indisponível até integração.

## Integração
Aprovação e revisão de integração pendentes. Não alterar catálogo de produção nem dados. Recursos com referências relativas; retorno integrado ../../../#biblioteca. O título Nexo é provisório, para distinguir a variante original do jogo comercial.
