import type { HabitKind, VisualKey } from "./types";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Palavras-chave (sem acento) -> visual. A ordem importa: o primeiro grupo que casar vence. */
const NUMERIC: [RegExp, VisualKey][] = [
  [/flexao|flexoes|prancha|polichinelo|paralela|push.?up/, "pushup"],
  [/cozinh|panela|receita|jantar|almoco|marmita|refeicao|preparar comida|fogao/, "pot"],
  [/skate|patins|patinar|manobra|longboard|\bpista de skate/, "skate"],
  [/natacao|nadar|piscina|hidroginastica|\bnado\b/, "swimmer"],
  [/pedal|bike|bicicleta|ciclismo|spinning/, "bike"],
  [/corrida|correr|\bcorro|trote|maratona|\b5k\b|\b10k\b/, "runner"],
  [/academia|treino|musculacao|\bpeso|forca|flexao|abdominal|agachamento|crossfit|halter|funcional|calistenia/, "weights"],
  [/caminh|passos|trilha|\bwalk|andar|passeio a pe|hiking/, "walker"],
  [/respir|inspira|ansiedade|pausa para respirar/, "breath"],
  [/medit|mindful|yoga|alongar|alongamento|orar|oracao|rezar|pilates|zen\b|relax/, "zen"],
  [/dente|escov|fio dental|enxaguante|higiene bucal/, "tooth"],
  [/tela|celular|redes sociais|rede social|desconect|scroll|detox digital/, "phone"],
  [/arrum|organiz|limp|faxina|casa\b|louca|lavar|roupa|cama\b|tarefas domesticas|bagunca/, "house"],
  [/energia|bateria|recarreg|descanso ativo|folga|pausa/, "battery"],
  [/pet|cachorro|gato|cao\b|passear com|ração|racao|animal de estimacao|pata/, "paw"],
  [/cafe|\bcha\b|cha de|infus|expresso|mate\b|chimarrao/, "cup"],
  [/agua|beber|hidrat|suco|litro/, "glass"],
  [/fruta|maca\b|saudavel|salada|verdura|legume|comer bem|alimenta|dieta|refeic|vegeta/, "apple"],
  [/program|codigo|codar|\bdev\b|desenvolv|software|github|leetcode|sistema/, "code"],
  [/violao|guitarra|piano|musica|cantar|canto|instrumento|bateria|ukulele|flauta|ensaio|teclado/, "music"],
  [/desenh|pintar|pintura|arte|aquarela|ilustra|croqui|sketch|design|criativ/, "palette"],
  [/estud|curso|faculdade|prova|concurso|tcc|aula|aprender|materia|revisar|vestibular|enem|mestrado/, "notebook"],
  [/arvore|crescer|paciencia|raiz|raizes|reflorest|crescimento|evoluir aos poucos/, "tree"],
  [/sol\b|vitamina d|ar livre|natureza|ao ar|banho de sol|quintal/, "sun"],
  [/lanc|startup|negocio|empreend|meta ousada|sonho|foguete|side project|projeto pessoal/, "rocket"],
  [/ler|leitura|livro|podcast|artigo/, "book"],
  [/carreira|projeto|trabalho/, "mountain"],
  [/dorm|sono|deitar|descans/, "moon"],
  [/gratid|amor|famil|filh|namor|abrac|carinho|amizade|ligar para|saude mental/, "heart"],
  [/foco|pomodoro|concentr|trabalho profundo|deep work/, "hourglass"],
  [/poup|econom|dinheiro|invest|reserva|guardar|financ/, "jar"],
  [/escrev|diario|journal|texto|redacao|blog/, "flame"],
  [/idioma|ingles|espanhol|frances|alemao|italiano|japones|plant|jardin|horta|vocabulario/, "plant"],
  [/tarefa|serie|rodada|repeti/, "beads"],
];

/** Palavras que aparecem na busca de visuais (além do nome e da dica de cada um). */
export function visualMatches(query: string, key: VisualKey, label: string, hint: string): boolean {
  const q = norm(query.trim());
  if (!q) return true;
  if (norm(`${label} ${hint}`).includes(q)) return true;
  return NUMERIC.some(([re, v]) => v === key && re.test(q));
}

const CHECK: [RegExp, VisualKey][] = [
  [/remedio|vitamina|suplement|medicament|pilula|creatina|colageno/, "pill"],
  [/sem |nao |parar de|evitar|abstin|largar|fumar|cigarro|acucar|alcool|bebida|refrigerante|doce|redes sociais|rede social|celular|vicio/, "shield"],
  [/acord|cedo|amanhec|sol\b|madrugar/, "sunrise"],
  [/noite|luz apagada|desligar|desconect|antes de dormir/, "lamp"],
  [/organiz|arrum|limp|faxina|cama|louca|skin|rosto|banho|dentes|escov/, "sparkle"],
];

/** Sugere o melhor visual para o nome digitado (ou null se nada combinar). */
export function suggestVisual(name: string, kind: HabitKind): VisualKey | null {
  const n = norm(name.trim());
  if (n.length < 3) return null;
  const table = kind === "check" ? CHECK : NUMERIC;
  for (const [re, v] of table) if (re.test(n)) return v;
  return null;
}
