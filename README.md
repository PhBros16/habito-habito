# Enso

Hábitos com calma, sem culpa. PWA pessoal, offline-first, feito com Next.js, Tailwind e Motion.

> **Enso** (円相) é o círculo zen traçado em um único gesto, deixado levemente aberto: a imperfeição é parte do desenho. É a ideia do app, hábitos sem culpa, e é o ícone dele. O nome fica em `src/lib/brand.ts`.

## Vitrine

| Hoje | Rotina em sequência | Evolução | Criar hábito |
|---|---|---|---|
| <img src="docs/screens/hoje-light.png" width="180"> | <img src="docs/screens/rotina-light.png" width="180"> | <img src="docs/screens/evolucao-light.png" width="180"> | <img src="docs/screens/criar-light.png" width="180"> |
| <img src="docs/screens/hoje-dark.png" width="180"> | <img src="docs/screens/rotina-dark.png" width="180"> | <img src="docs/screens/evolucao-dark.png" width="180"> | <img src="docs/screens/criar-dark.png" width="180"> |

As imagens são geradas com dados de demonstração por `tests/showcase.py`.

## O que já tem (Fase 1)

- **Interações nativas de hábito**
  - **Contar e acumular**, com quatro visuais à escolha (e uma miniatura ao vivo no formulário): **copo** (onda que enche, com bolhas), **livro** aberto (a pilha de páginas lidas engrossa e uma página vira a cada toque), **anel** que se fecha e **contas** que se acendem. Todos marcam o nível mínimo.
  - **Marcar** (respirar, movimento…): selo que "carimba", com nível **mínimo** e **ideal**
- **Mini-hábitos com níveis**: fazer o mínimo já conta
- **Modo dia difícil** (ícone de folha): reduz o dia ao essencial
- **Frases contextuais** em quatro tons (gentil, estoico, direto, leve): além do horário, reagem ao contexto (voltando após dias sem fazer, segunda, domingo, início do mês, já começou o dia) e às conquistas (mínimo, ideal, recomeço). Linguagem de apoio à autonomia e elogio ao processo, sem culpa; as frases de evento não repetem as últimas mostradas. Frase de identidade por hábito
- **15 visuais numéricos e 6 de check** (copo, livro, anel, contas, lua, planta, passos, pote, chama, barra, ampulheta, coração, pista, lótus, montanha; selo, sol, lâmpada, escudo, cápsula, brilho). Ao digitar o nome ("academia", "corrida", "meditar"...) o app sugere o visual, cada um com som próprio e **animação de retorno**: ao remover, o visual desfaz o gesto (páginas voltam, copo esvazia, moeda sai, planta murcha). O botão "−" desfaz o último passo adicionado
- **16 modelos de hábito** em quatro grupos (corpo, mente, rotina, dinheiro)
- **Sons de feedback** sintetizados no próprio navegador (sem arquivos, sem licença)
- **Som ambiente** (ícone de ondas no topo): mixer com chuva, vento, ondas e um piano generativo (notas de uma escala pentatônica com reverb), quatro predefinições, volume por camada e timer para desligar sozinho com fade. Tudo gerado no aparelho, offline; os volumes ficam salvos e o som nunca começa sozinho
- **Celebração** zen quando o dia é completado
- **Tema claro suave e escuro sofisticado**, seguindo o sistema ou escolhido nos ajustes
- **Histórico dos últimos 7 dias**, navegável
- **Check-in de humor e energia** (cinco rostos e três níveis, um toque cada); recolhe num resumo e dá para editar ou limpar. Em dia pesado (humor ≤ 2 ou energia baixa) as frases ficam mais acolhedoras e o app oferece deixar só o essencial
- **Retrospectiva semanal** (segunda a domingo): dias mantidos, anéis por dia, média e comparação com a semana anterior, melhor dia, hábito mais feito, humor médio e a frase de identidade com os "votos" da semana. Um convite aparece de domingo a terça, uma vez por semana; também há um atalho nas estatísticas
- **Jardim vivo**: cada hábito vira uma planta (flor, broto ou arbusto) que cresce com os dias feitos, de semente a frondosa. Nada morre: sem fazer por 3 dias a planta só "descansa" e volta a crescer quando você volta. Céu muda com a hora (amanhecer, dia, entardecer, noite com vaga-lumes) e borboletas visitam quando a sequência passa de 3, 7 e 14 dias
- **Pausas planejadas** (Ajustes → Pausas): viagem, doença, semana corrida. Dias em pausa não quebram a sequência, não entram nas médias, retrospectiva nem padrões, e as plantas dormem sem murchar. Podem ser futuras, passadas ou abertas ("até eu voltar"); se você fizer algo num dia de pausa, ele conta normalmente
- **Metas por semana ou mês** ("academia 3x por semana"), unidades em lista fechada, âncora "se-então" por hábito e checagem de obstáculos quando um hábito trava há 3+ dias
- **Detalhes por hábito**: calendário de 12 semanas, sequência, taxa, dia da semana mais forte, totais e uma leitura honesta
- **Diário** ligado ao check-in de humor (nota livre, fica só no aparelho) e tela **Sobre** com o conceito, o nome e as fontes científicas
- **Três abas** (Hoje, Evolução, Aprender). **Evolução**: antes e agora, constância semana a semana, o que mais cresceu, caminho até o automático (~66 dias, com a variação real do estudo), marcos e recomeços
- **Humor e diário**: calendário do mês e do ano com cores por humor, detalhe do dia (humor, energia, nota, hábitos feitos) e frases de apoio
- **Jardim**: crescimento desde o primeiro dia, resumo do que cresceu hoje, o que está perto de acontecer e "ver o jardim crescer"
- **Aprender**: 29 guias curtos com a força da evidência (forte, moderada, preliminar ou debatida), o que a ciência mostra, mitos, passos práticos, limites e fontes; cada guia pode virar um hábito para testar por uma semana
- **Backup em JSON** nos ajustes
- **Estatísticas** (ícone de gráfico no topo), tudo calculado localmente:
  - Dias seguidos, melhor sequência e conclusão dos últimos 30 dias
  - Mapa de calor das últimas 18 semanas
  - Seu dia da semana mais forte
  - Sequência, melhor marca e taxa por hábito
  - **Taxa de recuperação**: quão rápido você volta depois de um dia em branco
  - **Humor e energia**: gráfico dos últimos 14 dias e o que muda no seu ritmo (só com dados suficientes)
  - **Padrões** entre hábitos ("nos dias em que você faz A, faz B em X% das vezes"), só com dados suficientes
- **PWA instalável** e funcional offline; dados ficam no aparelho (IndexedDB)

## Rodar localmente

```bash
npm install
npm run dev        # http://localhost:3000
```

Produção local (o service worker só roda em produção):

```bash
npm run build && npm start
```

## Publicar (GitHub + Vercel)

```bash
git remote add origin https://github.com/PhBros16/habito-habito.git
git push -u origin main
```

Depois, em [vercel.com/new](https://vercel.com/new): importe o repositório. Nenhuma variável de ambiente é necessária. Cada `git push` na `main` publica sozinho.

**Instalar no celular:** abra a URL no navegador e use "Adicionar à tela inicial" (iOS: Compartilhar → Adicionar à Tela de Início).

> O app só guarda dados localmente (IndexedDB), então quem abrir a URL pública vê um app limpo, sem os seus dados.

## Estrutura

```
src/
  app/            layout, manifest (PWA), página
  components/     telas, sheets, celebração, semana, check-in, retrospectiva, jardim, pausas
    habits/       StampCheck · NumericHabit · HabitCard
      visuals/    15 visuais numéricos (registro em index.tsx)
  lib/
    types.ts      modelo de dados e níveis (mínimo/ideal)
    stats.ts      sequências, mapa de calor, recuperação e padrões
    checkin.ts    rótulos e regra de "dia pesado"
    garden.ts     estágios, crescimento e descanso das plantas
    pauses.ts     pausas planejadas (datas, motivos, textos)
    db.ts         IndexedDB (v2: hábitos, registros, ajustes, check-ins)
    store.tsx     estado global + persistência
    phrases.ts    frases por momento e tom (+ phrases-more.ts)
    guides*.ts    guias da aba Aprender (conteúdo com fontes)
    evolution.ts  números de evolução e marcos
    moodcal.ts    calendário de humor
    sound.ts      sons de feedback com Web Audio
    ambient.ts    mixer de som ambiente (chuva, vento, ondas, piano)
    templates.ts  hábitos prontos
public/
  sw.js           service worker (offline)
scripts/
  make-icons.mjs  gera os ícones do PWA
```

## Próximas fases

- **Fase 2 (resta):** rotinas com horários, notificações, empilhamento de hábitos
- **Fase 3:** retrospectiva anual

## Novidades da rodada 4

- Primeiro acesso com guia leve e perguntas de perfil (objetivo, quem quer ser) que personalizam as frases.
- Criar hábito: grupos recolhíveis, emoji no lugar da letra, paleta ampliada + RGB, dias fixos da semana, campos numéricos com vírgula e sem zero preso, lembretes (.ics e aviso no app).
- Ordenar hábitos arrastando; sheets travam o fundo e fecham com botão grande.
- Treino com bíceps 💪; visuais revisados.
- Som ambiente com 9 camadas, agendado pelo relógio de áudio (sem pausas em segundo plano) e retomada automática; sessão de meditação com timer por relógio do sistema.
- Diário recolhido (só "Ver Diário"), jardim expansível, Sobre com ilustração e pronúncia.
- `tests/`: scripts Playwright de rotina real (`python3 -I tests/t5.py` com `next start -p 3111`).

## Rotinas

Cada hábito pode ter um momento do dia (manhã, tarde, noite). A tela Hoje agrupa por momento e cada grupo tem "Em sequência": um passo por vez, com versão mínima e ideal, e "Pular por agora" sem culpa. Teste: `tests/t9.py`.

## Empilhamento

Em "Mais opções" do hábito: "Empilhar depois de…". Ao concluir o anterior, o app aponta o próximo da pilha ("Agora emenda com…"). Testes: `tests/t10.py` (lembretes) e `tests/t11.py` (empilhamento).

## Horários nas rotinas

Dentro de cada momento do dia, os hábitos com lembrete ficam em ordem de horário (⏰ no cartão) e o momento atual ganha a marca "agora". Teste: `tests/t12.py`.

## Instalação

Depois de alguns dias de prática, um cartão discreto convida a instalar o app (no iPhone: Compartilhar → Adicionar à Tela de Início; no Android/Chrome: botão Instalar). Teste: `tests/t13.py`.

## Segurança dos dados

Os dados ficam só no aparelho. Depois de 7 dias de prática o app sugere baixar um backup (e repete a cada 30 dias). Remover um hábito pede confirmação dentro do app. Teste: `tests/t15.py`.

## Aprender que vira prática

Cada guia termina com **Pôr em prática**: criar o hábito sugerido, criar já com um desafio de 7 dias, ou pôr o afazer na semana do Organizador (escolhendo os dias). Se você já tem o hábito, o guia avisa e só oferece o Organizador. Teste: `tests/t25.py`.

## Mini metas (desafios)

Em "Mais opções" do hábito: Mini meta de 7, 14, 21, 30, 60 ou 90 dias. O cartão mostra "Desafio · 12 de 30 dias" com uma barrinha. Conta os dias em que você cumpre pelo menos o mínimo, sem exigir sequência: um dia ruim só alonga o desafio. Ao chegar na meta, aparece o cartão "Desafio concluído" com "Continuar sem prazo" (vira meta diária contínua) ou "Novo desafio" maior. Teste: `tests/t24.py`.

## Organizador (aba Semana)

Monte a semana em texto ("segunda: javascript, inglês, faculdade, sql"), dê horário a cada afazer e marque como feito. A tela Hoje mostra o cartão "No organizador hoje" e, dentro da janela de 1 hora a partir do horário, o aviso "Na hora" com Feito e Depois (só com o app aberto). Com a notificação ligada em Ajustes, um aviso do sistema sai uma vez por item e dia quando o app está em segundo plano (computador e Android; no iPhone não é confiável); em outra aba do app aparece um toast. Em Ajustes, o botão do `.ics` leva os horários ao calendário do celular, que avisa mesmo com o app fechado. Testes: `tests/t19.py`, `t20.py`, `t21.py`, `t22.py` e `t23.py` (relógio simulado).

## Acessibilidade

Todos os alvos de toque têm pelo menos 44 px (exceto interruptores, de 56x32). `tests/audit.py` lista qualquer botão menor que 40 px nas telas principais. `tests/a11y.py` roda o axe-core (WCAG 2 A/AA) nos temas claro e escuro em Semana, Hoje, Novo hábito e Aprender (`npm i axe-core` fora do repositório e `AXE=<caminho>/axe.min.js`). O texto secundário tem contraste AA e o zoom da página está liberado.

## Visuais de hábito

Há 34 cenas animadas (corredor, caminhante, bicicleta, nadador, skate, árvore, barra de treino, zen, caderno, foguete, xícara, maçã, sol, música, pintura, código, patinha…). As figuras humanas usam cinemática inversa: cada membro é um traço contínuo, com pescoço, tronco e membros afilados (`Person` em `visuals/kit.tsx`). Digitar o nome do hábito sugere a cena certa e o campo "Como ele aparece" tem busca por palavra. Para revisar todas em 0, 50 e 100%, abra `/lab` (ou `python3 -I tests/lab.py <chave>`).

O Aprender tem uma gravura animada por guia (`GuideArt`).


## Aprender: trilha e áudio
- **Trilha ideal**: 29 guias em 6 etapas (do corpo à visão de longo prazo), com progresso e “comece por aqui”.
- **Ouvir o guia**: narração em pt-BR com a voz do aparelho (Web Speech), pausa/continua, velocidades 1x/1.15x/1.3x/0.9x. Tudo local, sem serviço externo.
- **Aprofundar + Na prática**: os 29 guias têm seções curtas, exemplos concretos e 11 gravuras em SVG. Há quiz “Para fixar”, escolha de voz e destaque do bloco que está sendo narrado.
