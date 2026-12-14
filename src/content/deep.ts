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
      example: "Dorme mal e toma café às 17h? Teste uma semana cortando a cafeína depois das 14h e compare como você adormece.",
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
  "foco-e-trocas": [
    {
      heading: "O custo escondido de cada troca",
      figure: "focus-blocks",
      text: [
        "Trocar de tarefa não é de graça: parte da atenção fica presa na tarefa anterior, e retomar o fio leva tempo. Pesquisas sobre interrupções no trabalho mostram perda de ritmo e mais estresse depois delas.",
        "A saída não é nunca ser interrompido, e sim proteger um bloco por vez e deixar as respostas para um horário combinado.",
      ],
      example: "Escolha um bloco de 25 minutos, ponha o celular em outro cômodo e anote numa linha “onde parei” antes de qualquer pausa. Ao voltar, essa linha economiza o recomeço.",
    },
  ],
  procrastinacao: [
    {
      heading: "Reduza o primeiro passo",
      text: [
        "Procrastinar costuma ser fuga de um desconforto, não preguiça. Planos do tipo “se acontecer X, faço Y” (Gollwitzer e Sheeran, 2006) ajudam a começar, com efeito de médio a grande nas análises.",
      ],
      example: "Em vez de “escrever o relatório”, decida: “Quando eu sentar à mesa, abro o arquivo e escrevo só o título e uma frase.” Começar costuma puxar o resto.",
    },
  ],
  "redes-sociais": [
    {
      heading: "Medir antes de mudar",
      text: [
        "A maioria das pessoas erra a estimativa do próprio tempo de tela. Olhar o relatório do aparelho por alguns dias já mostra onde está o peso, sem precisar de culpa.",
      ],
      example: "Veja o tempo da semana passada, escolha o app que mais pesa e fixe um limite 20% menor, não um corte total. Ajuste depois de uma semana.",
    },
  ],
  meditacao: [
    {
      heading: "Voltar é a prática",
      text: [
        "Na meditação de atenção plena, perceber que a mente foi embora e voltar com gentileza é o exercício, não um erro. Os efeitos observados em estudos são de pequenos a moderados e variam com o tipo de prática.",
      ],
      example: "Cinco minutos, sentado, atenção na respiração. Cada vez que notar um pensamento, pense “pensando” e volte ao ar entrando e saindo. Contar vezes que voltou é ponto, não falha.",
    },
  ],
  "habitos-na-pratica": [
    {
      heading: "A curva real de um hábito",
      figure: "habit-curve",
      text: [
        "No estudo de Lally e colegas (2009), 96 pessoas acompanharam um novo comportamento diário. O automatismo cresceu rápido no começo e depois estabilizou, num prazo que foi de 18 a 254 dias. A famosa regra dos 21 dias não vem de pesquisa.",
        "Faltar a um dia isolado não atrapalhou o processo de forma relevante. O que pesa é abandonar de vez.",
      ],
      example: "Ao falhar, a regra é “nunca duas vezes”: volte amanhã, com o tamanho mínimo do hábito.",
    },
  ],
  "piloto-automatico": [
    {
      heading: "Observar antes de mudar",
      text: [
        "Boa parte do dia roda no automático, disparada por contexto. Para mudar uma rotina, primeiro enxergue o gatilho. Só depois escolha um ponto onde encaixar uma pausa ou um detalhe diferente.",
      ],
      example: "Pegar o celular assim que acorda? Por três dias, anote a hora e o que você sentiu. Depois deixe o carregador fora do alcance da cama.",
    },
  ],
  dopamina: [
    {
      heading: "Atrito a seu favor",
      text: [
        "A dopamina está mais ligada a querer e buscar do que a prazer, e os divulgação popular exagera o que se sabe. A parte útil e bem apoiada é prática: o que está à mão e é fácil tende a ser feito.",
      ],
      example: "Deixe o violão no suporte da sala e o jogo no fundo do armário. Dificultar um pouco o que distrai e facilitar o que você quer fazer muda o dia sem depender de força de vontade.",
    },
  ],
  "recompensar-processo": [
    {
      heading: "Comemore o que está no seu controle",
      text: [
        "Recompensar o resultado (peso, nota) depende de fatores fora do seu alcance. Recompensar o processo (fui treinar, abri o livro) reforça justamente o comportamento que você quer repetir.",
      ],
      example: "Terminou o treino? Feche o app com um pequeno gesto de “feito”, como respirar fundo ou marcar no Enso. Comemorar na hora ajuda mais do que comemorar no fim do mês.",
    },
  ],
  impulsos: [
    {
      heading: "Surfar a onda",
      figure: "urge-wave",
      text: [
        "Vontades fortes costumam subir, chegar a um pico e baixar, em geral sem que você precise agir. A prática de atenção plena para impulsos (Bowen e Marlatt, 2009) propõe observá-las, em vez de brigar ou ceder de imediato.",
        "Isso não funciona como mágica nem para todo mundo. Combine com afastar a tentação e com um plano “se-então”.",
      ],
      example: "Bateu a vontade? Ponha um alarme de 10 minutos, respire e descreva a sensação (“aperto no peito, vontade de pegar o celular”). Se passar, anote.",
    },
  ],
  "excelencia-e-trivial": [
    {
      heading: "Um detalhe de cada vez",
      text: [
        "Quem evolui muito em uma habilidade costuma praticar detalhes específicos, com feedback, pouco além do conforto. A pesquisa de prática deliberada (Ericsson) enfatiza foco e correção, não só horas.",
      ],
      example: "Quer melhorar a escrita? Escolha um detalhe (frases mais curtas), escreva 10 linhas por dia e peça a alguém um comentário só sobre isso.",
    },
  ],
  "emocoes-e-amigdala": [
    {
      heading: "Nomear antes de reagir",
      text: [
        "Dar nome ao que se sente (“é ansiedade”) tende a diminuir a intensidade da emoção em estudos de laboratório (Lieberman e colegas, 2007). Respirar devagar, com expiração um pouco mais longa, ajuda o corpo a desacelerar.",
      ],
      example: "Antes de responder aquela mensagem, pare, diga em voz baixa o que sente e faça cinco respirações lentas, soltando o ar mais devagar do que puxou.",
    },
  ],
  "lentes-e-reavaliacao": [
    {
      heading: "Outra leitura da mesma cena",
      text: [
        "Reavaliar é trocar a interpretação de uma situação para mudar como você se sente. É uma das estratégias mais estudadas de regulação emocional, com efeito de pequeno a moderado.",
      ],
      example: "Seu chefe respondeu seco? Escreva a leitura automática (“está bravo comigo”) e mais duas possíveis (“está sem tempo”, “estava no celular”). Escolha agir pela mais útil.",
    },
  ],
  autodistanciamento: [
    {
      heading: "Falar consigo como com um amigo",
      text: [
        "Falar consigo mesmo em terceira pessoa ou pelo nome tende a trazer distância emocional, o que ajuda a pensar com mais calma (Kross e colegas). Os efeitos são em geral pequenos a moderados.",
      ],
      example: "Em vez de “o que eu faço?”, pergunte pelo seu nome: “(seu nome), o que você diria a um amigo nessa situação?”. Escreva a resposta em duas linhas.",
    },
  ],
  gratidao: [
    {
      heading: "Pouco e específico",
      text: [
        "Listar coisas boas pode melhorar o humor, mas com efeito de pequeno a moderado. Menos vezes e com detalhe tende a render mais do que listas diárias mecânicas.",
      ],
      example: "Uma vez por semana, escreva três coisas boas e por que aconteceram. Detalhe um momento, em vez de repetir “saúde e família”.",
    },
  ],
  "decidir-e-desistir": [
    {
      heading: "Decidir com critério de saída",
      text: [
        "Sem critério definido antes, a decisão de continuar ou parar fica refém do humor do dia. Definir de antemão o que significa “não deu certo” protege você de insistir por teimosia ou de largar por cansaço.",
      ],
      example: "Ao começar um curso, escreva: “Se em 4 semanas eu não tiver feito 3 aulas por semana, reviso o plano.” Na data, pergunte: “Se eu começasse hoje, continuaria?”",
    },
  ],
  "pensar-melhor": [
    {
      heading: "Nomear o viés",
      text: [
        "Vieses como o de confirmação (procurar o que concorda com você) são comuns, e treino ajuda um pouco, sem eliminá-los. Perguntas simples reduzem erros: “o que me faria mudar de ideia?”",
      ],
      example: "Antes de uma compra grande, escreva o motivo contra. Se ele ainda convence, siga em frente; se não, você acabou de poupar dinheiro.",
    },
  ],
  marshmallow: [
    {
      heading: "Espera é contexto, não destino",
      text: [
        "A versão famosa sugere que esperar aos 4 anos prediz o futuro. A reanálise (Watts e colegas, 2018), com amostra maior e mais diversa, mostrou associação bem menor, que diminuiu ao considerar família e contexto.",
      ],
      example: "Em vez de “tenho pouca força de vontade”, mude a situação: deixe o doce fora de casa e a recompensa maior visível, como a foto da viagem.",
    },
  ],
  "genes-e-hab": [
    {
      heading: "Interesse se constrói",
      text: [
        "Aptidão ajuda, mas interesse e habilidade também se desenvolvem com exposição e prática. Ninguém precisa já ser bom no que quer aprender para valer a pena começar.",
      ],
      example: "Nunca gostou de correr? Faça 10 minutos alternando andar e correr, com música sua, por duas semanas. Avalie depois, e não antes.",
    },
  ],
  "voce-daqui-a-dez-anos": [
    {
      heading: "A carta que vira ação",
      text: [
        "Sentir o “eu do futuro” mais próximo está associado a escolhas mais cuidadosas com dinheiro e saúde (Hershfield). A carta só ajuda se terminar em um passo pequeno e para quando.",
      ],
      example: "Escreva cinco linhas ao eu de daqui a 10 anos e termine com um hábito de 2 minutos que ele agradeceria, com dia e hora marcados.",
    },
  ],
  ambiente: [
    {
      heading: "Facilite o que você quer, dificulte o que não quer",
      text: [
        "O comportamento depende muito do contexto: o que está à vista e a poucos passos costuma ser feito. Mudar o ambiente é mais confiável do que contar com disciplina em dia ruim.",
      ],
      example: "Quer ler mais? Deixe o livro no travesseiro. Quer menos celular na cama? Carregue-o na sala. Cada passo a menos até o hábito e cada passo a mais até a distração contam.",
    },
  ],
  "luz-e-movimento": [
    {
      heading: "A luz como relógio",
      example: "Tome o café da manhã perto de uma janela ou na varanda. Dez minutos de luz cedo já contam como o primeiro hábito do dia.",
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
