import type { Guide } from "@/lib/guides";

/** Seções longas "Aprofundar", por id de guia. Texto cuidadoso, sem promessas. */
export const DEEP: Record<string, NonNullable<Guide["deep"]>> = {
  sono: [
    {
      heading: "A noite em ciclos",
      figure: "sleep-cycles",
      text: [
        "Dormir não é desligar: o cérebro passa a noite alternando fases. Em linhas gerais, o sono vai do leve ao profundo e depois ao sono REM, o dos sonhos mais vívidos, num ciclo de cerca de 90 minutos que se repete quatro ou cinco vezes.",
        "O sono profundo aparece mais nos primeiros ciclos; o REM ganha espaço perto do amanhecer. É um dos motivos de cortar o fim da noite fazer diferença: você perde justamente a parte mais rica em REM.",
        "Acordar no meio de um ciclo costuma deixar aquela sensação de torpor. Não dá para medir isso sem aparelho, então o mais útil é ter um horário de acordar estável, não tentar adivinhar o ciclo.",
      ],
    },
    {
      heading: "Por que a cafeína engana",
      figure: "caffeine",
      text: [
        "A cafeína bloqueia receptores de adenosina, uma substância que vai se acumulando enquanto você está acordado e aumenta a pressão para dormir. Ela não elimina o cansaço: só adia o sinal.",
        "A meia-vida da cafeína costuma ficar em torno de cinco horas, mas varia bastante de pessoa para pessoa. Um café às 16h pode deixar uma parte considerável da dose ainda ativa às 21h, e você pode adormecer normalmente e ainda assim dormir pior.",
        "O gráfico acima é uma ilustração com meia-vida de 5 horas, não uma medição sua.",
      ],
    },
    {
      heading: "Dívida de sono e fim de semana",
      text: [
        "Dormir pouco durante a semana e muito no sábado ajuda a aliviar o cansaço, mas não parece desfazer tudo. Estudos de laboratório com restrição de sono mostram que o desempenho e o humor levam mais de um dia para voltar ao normal.",
        "Além disso, acordar muito tarde no fim de semana desloca o relógio biológico e torna a noite de domingo mais difícil, um efeito às vezes chamado de jet lag social.",
        "Na prática: se precisar recuperar, prefira uma soneca curta de até 20 a 30 minutos no início da tarde e mantenha o horário de acordar dentro de uma ou duas horas do habitual.",
      ],
    },
    {
      heading: "Quando a cama vira lugar de preocupação",
      text: [
        "Se você deita e a mente acelera, o cérebro pode começar a associar a cama à vigília. Uma recomendação comum da terapia cognitivo-comportamental para insônia é sair da cama depois de cerca de 20 minutos sem sono, fazer algo calmo com luz baixa e voltar só quando sentir sono.",
        "Anotar num papel o que está na cabeça antes de deitar também ajuda algumas pessoas a soltar o assunto. Se a dificuldade durar semanas, vale procurar um profissional: existem tratamentos eficazes.",
      ],
    },
  ],
  "melhorar-a-memoria": [
    {
      heading: "Por que a gente esquece",
      figure: "forgetting",
      text: [
        "No fim do século XIX, Hermann Ebbinghaus mediu o próprio esquecimento e viu que a maior perda vem logo depois de aprender. Cada vez que você recupera o conteúdo, a queda seguinte fica mais lenta.",
        "Esquecer não é falha: é o cérebro descartando o que parece não ser usado. Revisar é avisar que aquilo importa.",
      ],
      example: "Aprendeu 10 palavras de inglês hoje? Revise amanhã, depois em uns 3 dias e depois em uns 7. Os intervalos são um ponto de partida, não uma regra exata.",
    },
    {
      heading: "Espalhar vence amontoar",
      figure: "spacing",
      text: [
        "Uma meta-análise de Cepeda e colegas (2006) reuniu centenas de comparações e concluiu que distribuir o estudo no tempo favorece a retenção a longo prazo, em relação a estudar tudo de uma vez.",
        "Amontoar até funciona para a prova de amanhã, mas deixa pouco para daqui a um mês. Se o objetivo é saber de verdade, espalhe.",
      ],
    },
    {
      heading: "Teste-se antes de reler",
      text: [
        "Roediger e Karpicke (2006) compararam reler o texto com tentar lembrá-lo. Na prova de uma semana depois, quem se testou foi melhor, embora se sentisse menos seguro. Reler dá sensação de domínio; lembrar dá domínio.",
      ],
      example: "Termine de ler, feche o material e escreva ou diga em voz alta tudo o que lembra. Só então abra de novo e confira o que faltou.",
    },
  ],
  "neurociencia-do-aprendizado": [
    {
      heading: "Misturar parece pior, mas rende mais",
      figure: "interleaving",
      text: [
        "Praticar um tipo de problema por vez dá a sensação de evolução rápida. Intercalar tipos obriga você a decidir qual método usar, que é justamente o que a prova ou a vida real pedem.",
        "Em um estudo com matemática (Rohrer e Taylor, 2007), quem intercalou foi pior durante a prática e melhor no teste posterior. O efeito foi observado em várias áreas, com tamanhos variados.",
      ],
      example: "Estudando para uma prova: em vez de fazer 20 exercícios de regra de três e depois 20 de porcentagem, faça 4 de cada, alternando.",
    },
    {
      heading: "Dificuldade boa e dificuldade ruim",
      text: [
        "Bjork chamou de “dificuldades desejáveis” as que exigem esforço mas estão ao seu alcance. Se você acerta tudo sem pensar, falta desafio. Se erra tudo, falta base.",
      ],
      example: "Regra prática: se acertar quase sempre, suba um degrau. Se errar quase sempre, volte um passo e peça um exemplo resolvido.",
    },
  ],
  "o-que-e-memoria": [
    {
      heading: "Um mapa das memórias",
      figure: "memory-types",
      text: [
        "A memória de longo prazo costuma ser dividida em explícita (o que dá para contar, como fatos e episódios) e implícita (o que aparece no fazer, como habilidades e hábitos).",
        "Isso importa porque cada uma se treina de um jeito. Fatos pedem relembrar e espaçar; habilidades pedem repetição com variação.",
      ],
      example: "Lembrar a data do aniversário de alguém é memória explícita. Andar de bicicleta depois de anos sem pedalar é implícita: você não consegue explicar o equilíbrio, mas faz.",
    },
    {
      heading: "Lembrar é reconstruir",
      text: [
        "Cada vez que você lembra algo, o cérebro monta a lembrança de novo, e pode alterá-la um pouco. Os estudos de Elizabeth Loftus mostraram que a forma de perguntar muda o que as pessoas dizem ter visto.",
        "Por isso, relato muito confiante não é o mesmo que relato exato. Para o que importa, anote na hora.",
      ],
    },
  ],
  "cerebro-preve-o-mundo": [
    {
      heading: "O ciclo da previsão",
      figure: "prediction",
      text: [
        "Uma linha de pesquisa descreve o cérebro como uma máquina de previsões: ele antecipa o que vai acontecer e usa a diferença para se corrigir. É uma ideia influente, mas ainda debatida.",
        "Para o dia a dia, o que importa é a consequência prática: sua primeira leitura de uma situação é uma hipótese, não um fato.",
      ],
      example: "Mandou mensagem e a pessoa não respondeu? A primeira leitura pode ser “está chateada comigo”. Liste duas outras explicações possíveis antes de agir.",
    },
  ],
  "aprender-fazendo": [
    {
      heading: "Um ciclo curto de produção",
      text: [
        "A ideia é trocar “estudar até saber” por “fazer um pedaço pequeno e ver onde trava”. Cada trava mostra exatamente o que falta aprender, o que torna o estudo seguinte mais focado.",
      ],
      example: "Quer aprender a cozinhar? Em vez de ver 10 vídeos, escolha uma receita, faça hoje e anote duas coisas que deram errado. Pesquise só isso.",
    },
  ],
  neuroplasticidade: [
    {
      heading: "Mudança vem de prática, não de truque",
      text: [
        "O cérebro adulto continua se adaptando, mas o que o muda é a repetição de algo específico, com um pouco de desafio. Não há atalho comprovado de “ativar” a plasticidade.",
      ],
      example: "Quer melhorar no violão? Dez minutos por dia numa troca de acordes que ainda sai torta rendem mais do que uma hora no sábado tocando o que você já sabe.",
    },
  ],
  "gostar-de-estudar": [
    {
      heading: "Comece pelo que você quer saber",
      text: [
        "A teoria da autodeterminação (Ryan e Deci) liga a motivação a três necessidades: autonomia, sensação de competência e vínculo. Estudo que você escolheu, com progresso visível e companhia, tende a pesar menos.",
      ],
      example: "Escolha uma pergunta sua (“por que o céu é azul?”), estude 10 minutos e conte a resposta a alguém. Registrar o que avançou no fim já conta como progresso.",
    },
  ],
  "luz-e-movimento": [
    {
      heading: "A luz como relógio",
      figure: "light-clock",
      text: [
        "Células especiais da retina enviam ao cérebro a informação de quanta luz existe lá fora, e é isso que ajusta o relógio biológico a cada dia. Luz forte de manhã adianta o relógio; luz forte à noite o atrasa.",
        "Mesmo num dia nublado, a luz ao ar livre costuma ser muito mais intensa do que a de um ambiente interno bem iluminado. Por isso, alguns minutos do lado de fora valem mais do que parece.",
        "À noite o movimento é o oposto: luz baixa e quente ajuda o corpo a sinalizar que o dia está acabando.",
      ],
    },
    {
      heading: "Movimento como remédio de baixa dose",
      text: [
        "Diretrizes de saúde pública, como as da Organização Mundial da Saúde, indicam algo em torno de 150 minutos por semana de atividade moderada para adultos, e qualquer quantidade acima de zero já traz algum benefício.",
        "Isso quer dizer que a caminhada de 10 minutos conta. Para quem está começando, o ganho relativo costuma ser maior justamente nos primeiros passos.",
        "O objetivo no Enso é a constância pequena: um hábito que você consegue repetir em dia ruim vale mais do que um plano perfeito que só funciona em semana boa.",
      ],
    },
  ],
};
