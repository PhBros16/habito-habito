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
