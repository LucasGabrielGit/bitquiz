import type {
  OptionId,
  QuestionDifficulty,
  QuestionLanguage,
  QuestionOptionRecord,
  QuestionStatus,
  TrackSlug,
  VariablesSchema,
} from "@/db/schema";

export type { OptionId, QuestionDifficulty, QuestionLanguage, TrackSlug };

export type TrackIconName =
  | "code"
  | "braces"
  | "atom"
  | "server"
  | "database"
  | "terminal"
  | "git-branch"
  | "shield";

export interface TrackSeed {
  slug: TrackSlug;
  title: string;
  description: string;
  icon: TrackIconName;
  accentColor: string;
  order: number;
  keywords: string[];
}

export interface QuestionSeed {
  id: string;
  stack: TrackSlug;
  difficulty: QuestionDifficulty;
  codeTemplate: string;
  variablesSchema: VariablesSchema | null;
  language: QuestionLanguage;
  prompt: string;
  options: QuestionOptionRecord[];
  correctOptionId: OptionId;
  explanation: string;
  docUrl: string;
  authorGithub: string;
  status: QuestionStatus;
  timesShown: number;
  timesCorrect: number;
}

export const INITIAL_TRACKS: TrackSeed[] = [
  {
    slug: "fundamentos-web",
    title: "Fundamentos Web",
    description:
      "HTML, CSS & Browser: especificidade, stacking context, layout moderno e renderização.",
    icon: "code",
    accentColor: "#818CF8",
    order: 1,
    keywords: ["html", "css", "browser", "flexbox", "grid", "dom", "frontend"],
  },
  {
    slug: "javascript-typescript",
    title: "JavaScript & TypeScript",
    description:
      "Event loop, coerção de tipos, closures e nuances de tipagem estrutural no TS.",
    icon: "braces",
    accentColor: "#D9F99D",
    order: 2,
    keywords: ["js", "ts", "javascript", "typescript", "event loop", "promises"],
  },
  {
    slug: "react-nextjs",
    title: "React & Next.js",
    description:
      "Hooks, renderização, Server Components, caching e armadilhas clássicas do App Router.",
    icon: "atom",
    accentColor: "#60A5FA",
    order: 3,
    keywords: ["react", "nextjs", "hooks", "jsx", "tsx", "rsc", "frontend"],
  },
  {
    slug: "nodejs-apis",
    title: "Node.js, REST & GraphQL",
    description:
      "Streams, status HTTP, idempotência, concorrência assíncrona e design de APIs.",
    icon: "server",
    accentColor: "#34D399",
    order: 4,
    keywords: ["node", "nodejs", "api", "rest", "graphql", "http", "backend"],
  },
  {
    slug: "sql-banco-de-dados",
    title: "SQL & Banco de Dados",
    description:
      "NULLs, JOINs, índices, transações e agregações que derrubam muita gente em entrevistas.",
    icon: "database",
    accentColor: "#38BDF8",
    order: 5,
    keywords: ["sql", "postgres", "postgresql", "database", "join", "indices"],
  },
  {
    slug: "python-algoritmos",
    title: "Python & Estruturas de Dados",
    description:
      "Argumentos mutáveis, list comprehensions, complexidade Big-O e pegadinhas do Python.",
    icon: "terminal",
    accentColor: "#FBBF24",
    order: 6,
    keywords: ["python", "algoritmos", "big-o", "estruturas", "dicts", "listas"],
  },
  {
    slug: "git-linux-docker",
    title: "Git, Linux & DevOps",
    description:
      "Reset vs revert, reflog, permissões Linux, containers Docker e rotina em produção.",
    icon: "git-branch",
    accentColor: "#F472B6",
    order: 7,
    keywords: ["git", "linux", "docker", "bash", "devops", "shell", "ci/cd"],
  },
  {
    slug: "seguranca-arquitetura",
    title: "Segurança Web & Arquitetura",
    description:
      "CORS, CSRF, XSS, JWT, rate limiting e decisões críticas de arquitetura distribuída.",
    icon: "shield",
    accentColor: "#FB7185",
    order: 8,
    keywords: ["seguranca", "security", "cors", "csrf", "xss", "jwt", "arquitetura"],
  },
];

export const INITIAL_QUESTIONS: QuestionSeed[] = [
  // ==================== 1. FUNDAMENTOS WEB (5) ====================
  {
    id: "css-01",
    stack: "fundamentos-web",
    difficulty: "medium",
    prompt:
      'Qual cor será aplicada ao texto do elemento <p id="aviso" class="destaque">?',
    codeTemplate: `#aviso { color: #9CA3AF; }
p.destaque { color: #38BDF8; }
:where(#aviso) { color: #D9F99D; }`,
    variablesSchema: null,
    language: "css",
    options: [
      { id: "a", label: "#D9F99D, pois :where(#aviso) aparece por último" },
      { id: "b", label: "#9CA3AF, pois :where() tem especificidade zero" },
      { id: "c", label: "#38BDF8, pois combina elemento e classe" },
      { id: "d", label: "Nenhuma, pois :where() não aceita seletores de ID" },
    ],
    correctOptionId: "b",
    explanation:
      "A pseudo-classe :where() sempre possui especificidade 0-0-0, independentemente dos seletores internos.\nPor isso #aviso (1-0-0) vence tanto p.destaque (0-1-1) quanto :where(#aviso) (0-0-0).",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/:where",
    authorGithub: "@carol_css",
    status: "approved",
    timesShown: 42,
    timesCorrect: 27,
  },
  {
    id: "css-02",
    stack: "fundamentos-web",
    difficulty: "medium",
    prompt:
      "O elemento .modal tem z-index: 9999, mas ainda fica atrás de um elemento irmão com z-index: 2. Qual propriedade no pai de .modal explica isso?",
    codeTemplate: `.pai {
  opacity: 0.99;
}
.modal {
  position: fixed;
  z-index: 9999;
}`,
    variablesSchema: null,
    language: "css",
    options: [
      { id: "a", label: "opacity menor que 1 cria um novo stacking context no pai" },
      { id: "b", label: "position: fixed ignora z-index acima de 1000" },
      { id: "c", label: "opacity: 0.99 desativa position: fixed automaticamente" },
      { id: "d", label: "Apenas overflow: hidden pode isolar z-index" },
    ],
    correctOptionId: "a",
    explanation:
      "Qualquer valor de opacity menor que 1 cria um novo contexto de empilhamento (stacking context).\nO z-index do filho fica restrito ao contexto do pai e não compete com elementos fora dele.",
    docUrl:
      "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Understanding_z-index/Stacking_context",
    authorGithub: "@rafa_frontend",
    status: "approved",
    timesShown: 38,
    timesCorrect: 24,
  },
  {
    id: "css-03",
    stack: "fundamentos-web",
    difficulty: "easy",
    prompt:
      "Qual será a largura total renderizada na tela do elemento .card com o CSS abaixo?",
    codeTemplate: `.card {
  width: {{w}}px;
  padding: {{p}}px;
  border: {{b}}px solid #1F2937;
  box-sizing: content-box;
}`,
    variablesSchema: {
      w: { type: "choice", values: [160, 200, 240] },
      p: { type: "choice", values: [10, 15, 20] },
      b: { type: "choice", values: [2, 4, 5] },
    },
    language: "css",
    options: [
      { id: "a", label: "{{w}}px" },
      { id: "b", label: "{{w + p + b}}px" },
      { id: "c", label: "{{w + p * 2}}px" },
      { id: "d", label: "{{w + p * 2 + b * 2}}px" },
    ],
    correctOptionId: "d",
    explanation:
      "Com box-sizing: content-box (padrão do CSS), width define apenas a área de conteúdo.\nSomando padding esquerdo/direito ({{p * 2}}px) e bordas ({{b * 2}}px), a largura final é {{w + p * 2 + b * 2}}px.",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/box-sizing",
    authorGithub: "@dev_aline",
    status: "approved",
    timesShown: 51,
    timesCorrect: 39,
  },
  {
    id: "css-04",
    stack: "fundamentos-web",
    difficulty: "hard",
    prompt:
      "Dentro de um flex container em linha, um item com texto longo sem espaços estoura a largura do container mesmo com flex: 1. Qual propriedade resolve isso?",
    codeTemplate: `.row { display: flex; }
.col {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}`,
    variablesSchema: null,
    language: "css",
    options: [
      { id: "a", label: "Adicionar flex-shrink: 1 em .col" },
      { id: "b", label: "Adicionar min-width: 0 em .col" },
      { id: "c", label: "Trocar flex: 1 por flex: auto" },
      { id: "d", label: "Adicionar display: block em .row" },
    ],
    correctOptionId: "b",
    explanation:
      "Itens flex possuem min-width: auto por padrão, o que impede que encolham abaixo do tamanho intrínseco do conteúdo.\nDefinir min-width: 0 libera o encolhimento e permite que o text-overflow: ellipsis funcione.",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS/min-width",
    authorGithub: "@lucas_ui",
    status: "approved",
    timesShown: 29,
    timesCorrect: 14,
  },
  {
    id: "css-05",
    stack: "fundamentos-web",
    difficulty: "medium",
    prompt:
      "Dois parágrafos consecutivos possuem margin-bottom: {{m1}}px e margin-top: {{m2}}px em fluxo normal (block). Qual será a distância vertical entre eles?",
    codeTemplate: `p:first-child { margin-bottom: {{m1}}px; }
p:last-child  { margin-top: {{m2}}px; }`,
    variablesSchema: {
      m1: { type: "choice", values: [24, 32, 40] },
      m2: { type: "choice", values: [12, 16, 20] },
    },
    language: "css",
    options: [
      { id: "a", label: "{{m1 + m2}}px (soma das duas margens)" },
      { id: "b", label: "{{min(m1, m2)}}px (prevalece a menor margem)" },
      { id: "c", label: "{{max(m1, m2)}}px (margin collapse usa a maior)" },
      { id: "d", label: "{{m1 - m2}}px (diferença entre as margens)" },
    ],
    correctOptionId: "c",
    explanation:
      "No fluxo de bloco normal, margens verticais adjacentes colapsam em vez de se somarem (margin collapsing).\nO espaço resultante entre os elementos é o maior valor positivo entre as duas margens: {{max(m1, m2)}}px.",
    docUrl:
      "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_box_model/Mastering_margin_collapsing",
    authorGithub: "@thiago_layout",
    status: "approved",
    timesShown: 44,
    timesCorrect: 31,
  },

  // ==================== 2. JAVASCRIPT & TYPESCRIPT (5) ====================
  {
    id: "jsts-01",
    stack: "javascript-typescript",
    difficulty: "medium",
    prompt: "Qual é a ordem exata impressa no console ao executar este código?",
    codeTemplate: `console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");`,
    variablesSchema: null,
    language: "typescript",
    options: [
      { id: "a", label: "A, B, C, D" },
      { id: "b", label: "A, D, B, C" },
      { id: "c", label: "A, D, C, B" },
      { id: "d", label: "A, C, D, B" },
    ],
    correctOptionId: "c",
    explanation:
      "Primeiro executa todo o código síncrono (A, D). Em seguida, a fila de microtasks (Promises → C) tem prioridade sobre a fila de macrotasks (setTimeout → B).\nPor isso a saída garantida pelo Event Loop é A, D, C, B.",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop",
    authorGithub: "@vitor_js",
    status: "approved",
    timesShown: 63,
    timesCorrect: 45,
  },
  {
    id: "jsts-02",
    stack: "javascript-typescript",
    difficulty: "easy",
    prompt: "Qual será a saída no console do snippet abaixo?",
    codeTemplate: `const a = null;
const b = undefined;
console.log(typeof a, typeof b);`,
    variablesSchema: null,
    language: "typescript",
    options: [
      { id: "a", label: '"null" "undefined"' },
      { id: "b", label: '"object" "undefined"' },
      { id: "c", label: '"object" "object"' },
      { id: "d", label: '"undefined" "undefined"' },
    ],
    correctOptionId: "b",
    explanation:
      'typeof null retorna "object" devido a um bug histórico da primeira implementação do JavaScript mantido por compatibilidade.\nJá typeof undefined retorna corretamente "undefined".',
    docUrl:
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof",
    authorGithub: "@juliana_dev",
    status: "approved",
    timesShown: 55,
    timesCorrect: 44,
  },
  {
    id: "jsts-03",
    stack: "javascript-typescript",
    difficulty: "medium",
    prompt: "O que a expressão abaixo retorna em JavaScript?",
    codeTemplate: `const nums = [10, 2, 1, 20];
nums.sort();
console.log(nums);`,
    variablesSchema: null,
    language: "typescript",
    options: [
      { id: "a", label: "[1, 2, 10, 20]" },
      { id: "b", label: "[1, 10, 2, 20]" },
      { id: "c", label: "[20, 10, 2, 1]" },
      { id: "d", label: "TypeError: comparator required" },
    ],
    correctOptionId: "b",
    explanation:
      'Sem função de comparação, Array.prototype.sort() converte os elementos para string e ordena em ordem lexicográfica (UTF-16).\nPor isso "10" vem antes de "2"; para números, sempre passe (a, b) => a - b.',
    docUrl:
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort",
    authorGithub: "@guilherme_ts",
    status: "approved",
    timesShown: 49,
    timesCorrect: 33,
  },
  {
    id: "jsts-04",
    stack: "javascript-typescript",
    difficulty: "hard",
    prompt:
      "Em TypeScript, qual é o comportamento de uma variável tipada como unknown em comparação com any?",
    codeTemplate: `function parse(input: unknown) {
  return input.toUpperCase();
}`,
    variablesSchema: null,
    language: "typescript",
    options: [
      { id: "a", label: "Compila normalmente, igual a any" },
      { id: "b", label: "Erro de compilação até você estreitar o tipo (type narrowing)" },
      { id: "c", label: "Aceita apenas strings e números" },
      { id: "d", label: "Converte o valor automaticamente para string em runtime" },
    ],
    correctOptionId: "b",
    explanation:
      "unknown é a alternativa type-safe ao any: aceita qualquer valor na entrada, mas proíbe operações sobre ele sem validação prévia.\nVocê precisa checar typeof input === 'string' antes de chamar toUpperCase().",
    docUrl: "https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown",
    authorGithub: "@fernanda_ts",
    status: "approved",
    timesShown: 39,
    timesCorrect: 28,
  },
  {
    id: "jsts-05",
    stack: "javascript-typescript",
    difficulty: "medium",
    prompt: "Qual é o resultado da expressão usando ?? (Nullish Coalescing)?",
    codeTemplate: `const count = 0;
const a = count || {{fallback}};
const b = count ?? {{fallback}};
console.log(a, b);`,
    variablesSchema: {
      fallback: { type: "choice", values: [10, 25, 42] },
    },
    language: "typescript",
    options: [
      { id: "a", label: "0 e 0" },
      { id: "b", label: "{{fallback}} e {{fallback}}" },
      { id: "c", label: "{{fallback}} e 0" },
      { id: "d", label: "0 e {{fallback}}" },
    ],
    correctOptionId: "c",
    explanation:
      "O operador || faz fallback para qualquer valor falsy (0, '', false, null, undefined), retornando {{fallback}}.\nJá ?? só ativa o fallback quando o lado esquerdo é null ou undefined, preservando 0.",
    docUrl:
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing",
    authorGithub: "@bruno_node",
    status: "approved",
    timesShown: 52,
    timesCorrect: 41,
  },

  // ==================== 3. REACT & NEXT.JS (5) ====================
  {
    id: "react-01",
    stack: "react-nextjs",
    difficulty: "medium",
    prompt:
      "Ao clicar uma vez no botão abaixo com count inicial 0, qual valor final de count será renderizado?",
    codeTemplate: `function Counter() {
  const [count, setCount] = useState(0);
  function handleClick() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }
  return <button onClick={handleClick}>{count}</button>;
}`,
    variablesSchema: null,
    language: "jsx",
    options: [
      { id: "a", label: "3, pois setCount foi chamado três vezes" },
      { id: "b", label: "1, pois todas as chamadas leem o mesmo snapshot de count (0)" },
      { id: "c", label: "0, pois React ignora chamadas repetidas" },
      { id: "d", label: "Erro de loop infinito de renderização" },
    ],
    correctOptionId: "b",
    explanation:
      "Dentro de um mesmo render, o estado count é um snapshot imutável (0), então todas as 3 chamadas enfileiram setCount(0 + 1).\nPara acumular atualizações no mesmo tick, use a forma funcional: setCount(c => c + 1).",
    docUrl: "https://react.dev/learn/queueing-a-series-of-state-updates",
    authorGithub: "@camila_react",
    status: "approved",
    timesShown: 34,
    timesCorrect: 23,
  },
  {
    id: "react-02",
    stack: "react-nextjs",
    difficulty: "medium",
    prompt:
      "Por que usar o índice do array como key em uma lista reordenável ou filtrável causa bugs sutis no React?",
    codeTemplate: `{items.map((item, index) => (
  <TodoInput key={index} defaultValue={item.title} />
))}`,
    variablesSchema: null,
    language: "jsx",
    options: [
      { id: "a", label: "O React proíbe números como key" },
      { id: "b", label: "Ao inserir/remover no início, o React reutiliza instâncias e estado interno no item errado" },
      { id: "c", label: "Causa memory leak obrigatório no useEffect" },
      { id: "d", label: "Impede o uso de Tailwind nos filhos" },
    ],
    correctOptionId: "b",
    explanation:
      "O React reconcilia elementos pela key. Quando a ordem muda, o índice 0 passa a apontar para outro item, mas o React mantém o estado local do DOM/componente anterior.\nSempre use um identificador estável e único (ex: item.id).",
    docUrl: "https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key",
    authorGithub: "@edu_next",
    status: "approved",
    timesShown: 41,
    timesCorrect: 32,
  },
  {
    id: "react-03",
    stack: "react-nextjs",
    difficulty: "hard",
    prompt:
      "No Next.js App Router, o que acontece se você importar um Server Component diretamente dentro de um arquivo com 'use client'?",
    codeTemplate: `"use client";
import { ServerDataList } from "./server-data-list";

export function Panel() {
  return <ServerDataList />;
}`,
    variablesSchema: null,
    language: "jsx",
    options: [
      { id: "a", label: "ServerDataList continua rodando apenas no servidor" },
      { id: "b", label: "ServerDataList entra no bundle do cliente (e quebra se usar APIs server-only)" },
      { id: "c", label: "O Next.js converte Panel automaticamente em Server Component" },
      { id: "d", label: "Funciona apenas em produção, nunca em dev" },
    ],
    correctOptionId: "b",
    explanation:
      "Tudo que é importado dentro de um módulo 'use client' passa a fazer parte da árvore do cliente.\nPara compor um Server Component dentro de um Client Component, passe-o como prop children.",
    docUrl: "https://nextjs.org/docs/app/getting-started/server-and-client-components",
    authorGithub: "@patricia_next",
    status: "approved",
    timesShown: 28,
    timesCorrect: 15,
  },
  {
    id: "react-04",
    stack: "react-nextjs",
    difficulty: "easy",
    prompt:
      "Qual é a utilidade da função de retorno (cleanup) dentro de um useEffect?",
    codeTemplate: `useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}, []);`,
    variablesSchema: null,
    language: "jsx",
    options: [
      { id: "a", label: "Executar antes da desmontagem ou da próxima reexecução do efeito, evitando vazamentos" },
      { id: "b", label: "Retornar o JSX renderizado pelo componente" },
      { id: "c", label: "Forçar uma nova renderização imediata" },
      { id: "d", label: "Cancelar requisições fetch automaticamente sem AbortController" },
    ],
    correctOptionId: "a",
    explanation:
      "O React executa a função de cleanup antes de rodar o efeito novamente e quando o componente é desmontado.\nIsso limpa timers, listeners e assinaturas para evitar memory leaks e callbacks duplicados.",
    docUrl: "https://react.dev/reference/react/useEffect",
    authorGithub: "@andre_hooks",
    status: "approved",
    timesShown: 46,
    timesCorrect: 40,
  },
  {
    id: "react-05",
    stack: "react-nextjs",
    difficulty: "medium",
    prompt:
      "Quando você passa um objeto inline como dependência de um useEffect sem memoização, o que acontece a cada render do componente?",
    codeTemplate: `const config = { page: 1 };
useEffect(() => {
  fetchItems(config);
}, [config]);`,
    variablesSchema: null,
    language: "jsx",
    options: [
      { id: "a", label: "O efeito roda apenas uma vez, pois o conteúdo de config não mudou" },
      { id: "b", label: "O efeito dispara em todo render, pois {} !== {} (nova referência)" },
      { id: "c", label: "O React faz deep-equal automático em objetos" },
      { id: "d", label: "Lança erro de compilação no TypeScript" },
    ],
    correctOptionId: "b",
    explanation:
      "O React compara dependências com Object.is (comparação por referência). Um literal de objeto cria uma nova referência a cada render.\nPrefira depender de primitivos ([page]) ou mover o objeto para dentro do efeito.",
    docUrl: "https://react.dev/learn/removing-effect-dependencies",
    authorGithub: "@camila_react",
    status: "approved",
    timesShown: 37,
    timesCorrect: 26,
  },

  // ==================== 4. NODE.JS, REST & GRAPHQL (5) ====================
  {
    id: "node-01",
    stack: "nodejs-apis",
    difficulty: "medium",
    prompt:
      "Em uma API REST, qual método HTTP deve ser idempotente por especificação — ou seja, repetir a mesma requisição N vezes mantém o mesmo estado final?",
    codeTemplate: `PUT /api/users/42 HTTP/1.1
Content-Type: application/json

{ "name": "Ada Lovelace" }`,
    variablesSchema: null,
    language: "json",
    options: [
      { id: "a", label: "POST é sempre idempotente; PUT nunca é" },
      { id: "b", label: "PUT é idempotente; POST não é garantido como idempotente" },
      { id: "c", label: "Nenhum método que envia body pode ser idempotente" },
      { id: "d", label: "Apenas GET é idempotente no HTTP" },
    ],
    correctOptionId: "b",
    explanation:
      "PUT substitui o recurso alvo pelo payload enviado, logo repetir a chamada produz o mesmo estado final no servidor.\nJá POST normalmente cria um novo recurso a cada chamada (não idempotente).",
    docUrl: "https://developer.mozilla.org/en-US/docs/Glossary/Idempotent",
    authorGithub: "@bruno_node",
    status: "approved",
    timesShown: 33,
    timesCorrect: 25,
  },
  {
    id: "node-02",
    stack: "nodejs-apis",
    difficulty: "hard",
    prompt:
      "Qual a diferença entre Promise.all() e Promise.allSettled() quando uma das 3 Promises falha?",
    codeTemplate: `const results = await Promise.all([
  fetchUser(),
  fetchOrders(), // rejeita com erro 500
  fetchProfile(),
]);`,
    variablesSchema: null,
    language: "typescript",
    options: [
      { id: "a", label: "Promise.all rejeita imediatamente com o primeiro erro; allSettled espera todas e retorna status individual" },
      { id: "b", label: "Promise.all ignora erros; allSettled lança exceção" },
      { id: "c", label: "Ambos retornam apenas as Promises resolvidas" },
      { id: "d", label: "Promise.all executa sequencialmente, uma por vez" },
    ],
    correctOptionId: "a",
    explanation:
      "Promise.all tem comportamento fail-fast: assim que qualquer Promise rejeita, a Promise agregada rejeita.\nPromise.allSettled sempre resolve após todas terminarem, devolvendo { status: 'fulfilled' | 'rejected' } para cada item.",
    docUrl:
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled",
    authorGithub: "@rodrigo_api",
    status: "approved",
    timesShown: 45,
    timesCorrect: 34,
  },
  {
    id: "node-03",
    stack: "nodejs-apis",
    difficulty: "easy",
    prompt:
      "Em HTTP, qual a diferença semântica entre os status 401 Unauthorized e 403 Forbidden?",
    codeTemplate: `{
  "status": 403,
  "error": "Forbidden",
  "message": "Apenas administradores podem aprovar questões."
}`,
    variablesSchema: null,
    language: "json",
    options: [
      { id: "a", label: "401 indica falta de autenticação válida; 403 indica usuário autenticado sem permissão" },
      { id: "b", label: "403 indica token expirado; 401 indica rota inexistente" },
      { id: "c", label: "São sinônimos intercambiáveis na RFC" },
      { id: "d", label: "401 é apenas para GraphQL e 403 apenas para REST" },
    ],
    correctOptionId: "a",
    explanation:
      "401 Unauthorized significa que faltam credenciais válidas (o servidor não sabe quem você é).\n403 Forbidden significa que o servidor validou sua identidade, mas você não tem autorização para aquele recurso.",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/403",
    authorGithub: "@caio_http",
    status: "approved",
    timesShown: 50,
    timesCorrect: 41,
  },
  {
    id: "node-04",
    stack: "nodejs-apis",
    difficulty: "medium",
    prompt:
      "No Node.js, qual o principal problema de usar fs.readFileSync() dentro de uma rota HTTP de alto tráfego?",
    codeTemplate: `app.get("/report", (req, res) => {
  const data = fs.readFileSync("./big-report.json", "utf8");
  res.send(data);
});`,
    variablesSchema: null,
    language: "typescript",
    options: [
      { id: "a", label: "Bloqueia a thread principal do Event Loop, travando todas as outras requisições simultâneas" },
      { id: "b", label: "Não suporta arquivos maiores que 1MB" },
      { id: "c", label: "Corrompe a codificação UTF-8 em Linux" },
      { id: "d", label: "Cria um novo processo filho a cada leitura" },
    ],
    correctOptionId: "a",
    explanation:
      "Chamadas síncronas bloqueiam a única thread de execução JS do Event Loop até o I/O terminar.\nEm servidores HTTP, prefira fs.promises.readFile() ou fs.createReadStream() para manter concorrência não bloqueante.",
    docUrl: "https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop",
    authorGithub: "@larissa_node",
    status: "approved",
    timesShown: 31,
    timesCorrect: 26,
  },
  {
    id: "node-05",
    stack: "nodejs-apis",
    difficulty: "hard",
    prompt:
      "Em APIs GraphQL, qual problema clássico o padrão DataLoader resolve nos resolvers?",
    codeTemplate: `// Para 20 posts, executa 1 query de posts + 20 queries de autor
SELECT * FROM users WHERE id = 1;
SELECT * FROM users WHERE id = 2;
-- ... repetido 20 vezes`,
    variablesSchema: null,
    language: "sql",
    options: [
      { id: "a", label: "Problema N+1 queries, agrupando buscas no mesmo tick em batch (ex: WHERE id IN (...))" },
      { id: "b", label: "Compressão Gzip automática do JSON" },
      { id: "c", label: "Prevenção de SQL Injection sem prepared statements" },
      { id: "d", label: "Balanceamento de carga entre múltiplos servidores" },
    ],
    correctOptionId: "a",
    explanation:
      "Resolvers aninhados em GraphQL frequentemente disparam 1 query extra por item retornado (problema N+1).\nO DataLoader coleta os IDs durante o mesmo tick do Event Loop e dispara uma única consulta em lote + cache por requisição.",
    docUrl: "https://graphql.org/learn/execution/",
    authorGithub: "@rodrigo_api",
    status: "approved",
    timesShown: 25,
    timesCorrect: 18,
  },

  // ==================== 5. SQL & BANCO DE DADOS (5) ====================
  {
    id: "sql-01",
    stack: "sql-banco-de-dados",
    difficulty: "easy",
    prompt:
      "A tabela users tem {{total}} linhas, sendo que {{nulos}} linhas possuem email = NULL. Qual o resultado de COUNT(*) e COUNT(email)?",
    codeTemplate: `SELECT COUNT(*) AS total, COUNT(email) AS com_email
FROM users;`,
    variablesSchema: {
      total: { type: "choice", values: [5, 8, 10] },
      nulos: { type: "choice", values: [1, 2, 3] },
    },
    language: "sql",
    options: [
      { id: "a", label: "total = {{total}}, com_email = {{total}}" },
      { id: "b", label: "total = {{total}}, com_email = {{total - nulos}}" },
      { id: "c", label: "total = {{total - nulos}}, com_email = {{total - nulos}}" },
      { id: "d", label: "Erro de execução por causa dos valores NULL" },
    ],
    correctOptionId: "b",
    explanation:
      "COUNT(*) conta todas as {{total}} linhas retornadas, incluindo linhas com colunas NULL.\nJá COUNT(coluna) ignora valores NULL, contabilizando apenas os {{total - nulos}} registros preenchidos.",
    docUrl: "https://www.postgresql.org/docs/current/functions-aggregate.html",
    authorGithub: "@marina_dba",
    status: "approved",
    timesShown: 47,
    timesCorrect: 38,
  },
  {
    id: "sql-02",
    stack: "sql-banco-de-dados",
    difficulty: "medium",
    prompt:
      "A tabela orders tem 5 pedidos: 2 com status 'paid', 2 com 'pending' e 1 com status NULL. Quantas linhas a query abaixo retorna?",
    codeTemplate: `SELECT * FROM orders
WHERE status <> 'paid';`,
    variablesSchema: null,
    language: "sql",
    options: [
      { id: "a", label: "3 linhas (pending + NULL)" },
      { id: "b", label: "2 linhas (apenas pending)" },
      { id: "c", label: "0 linhas" },
      { id: "d", label: "5 linhas" },
    ],
    correctOptionId: "b",
    explanation:
      "Em SQL, qualquer comparação com NULL usando = ou <> resulta em UNKNOWN, que é filtrado pelo WHERE.\nPara incluir nulos, é preciso usar IS DISTINCT FROM 'paid' ou acrescentar OR status IS NULL.",
    docUrl: "https://www.postgresql.org/docs/current/functions-comparison.html",
    authorGithub: "@pedro_pg",
    status: "approved",
    timesShown: 36,
    timesCorrect: 21,
  },
  {
    id: "sql-03",
    stack: "sql-banco-de-dados",
    difficulty: "medium",
    prompt:
      "Por que a query abaixo falha no PostgreSQL ao tentar filtrar pelo alias total_gasto no WHERE?",
    codeTemplate: `SELECT user_id, SUM(amount) AS total_gasto
FROM payments
WHERE total_gasto > 100
GROUP BY user_id;`,
    variablesSchema: null,
    language: "sql",
    options: [
      { id: "a", label: "Aliases com underscore não são aceitos no WHERE" },
      { id: "b", label: "WHERE é avaliado antes do GROUP BY e do SELECT" },
      { id: "c", label: "SUM() só funciona em subqueries" },
      { id: "d", label: "Faltou ORDER BY antes do GROUP BY" },
    ],
    correctOptionId: "b",
    explanation:
      "A ordem lógica de execução é FROM → WHERE → GROUP BY → HAVING → SELECT.\nComo WHERE roda antes da agregação, filtros sobre funções agregadas como SUM() devem ficar na cláusula HAVING.",
    docUrl: "https://www.postgresql.org/docs/current/queries-table-expressions.html",
    authorGithub: "@bia_data",
    status: "approved",
    timesShown: 40,
    timesCorrect: 29,
  },
  {
    id: "sql-04",
    stack: "sql-banco-de-dados",
    difficulty: "hard",
    prompt:
      "Ao adicionar WHERE o.total > 50 em um LEFT JOIN entre users (u) e orders (o), o que acontece com usuários sem pedidos?",
    codeTemplate: `SELECT u.name, o.total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.total > 50;`,
    variablesSchema: null,
    language: "sql",
    options: [
      { id: "a", label: "Continuam aparecendo com o.total = NULL" },
      { id: "b", label: "São removidos, transformando o LEFT JOIN em INNER JOIN" },
      { id: "c", label: "Aparecem com o.total = 0" },
      { id: "d", label: "O banco lança erro de ambiguidade" },
    ],
    correctOptionId: "b",
    explanation:
      "Usuários sem pedidos chegam ao WHERE com o.total = NULL, e NULL > 50 avalia como UNKNOWN, descartando a linha.\nPara preservar usuários sem pedidos, mova o filtro o.total > 50 para a cláusula ON do LEFT JOIN.",
    docUrl:
      "https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN",
    authorGithub: "@henrique_sql",
    status: "approved",
    timesShown: 33,
    timesCorrect: 17,
  },
  {
    id: "sql-05",
    stack: "sql-banco-de-dados",
    difficulty: "hard",
    prompt:
      "Qual a principal diferença entre UNION e UNION ALL ao combinar dois conjuntos de resultados?",
    codeTemplate: `SELECT email FROM leads
UNION ALL
SELECT email FROM customers;`,
    variablesSchema: null,
    language: "sql",
    options: [
      { id: "a", label: "UNION ALL ordena os resultados automaticamente" },
      {
        id: "b",
        label:
          "UNION remove duplicatas; UNION ALL mantém todas as linhas e é mais rápido",
      },
      { id: "c", label: "UNION ALL remove duplicatas; UNION mantém todas" },
      { id: "d", label: "UNION permite números diferentes de colunas" },
    ],
    correctOptionId: "b",
    explanation:
      "UNION executa uma etapa extra de deduplicação (sort/hash) para eliminar linhas idênticas.\nUNION ALL concatena os resultados diretamente, evitando esse custo quando duplicatas são aceitáveis ou impossíveis.",
    docUrl: "https://www.postgresql.org/docs/current/queries-union.html",
    authorGithub: "@clara_backend",
    status: "approved",
    timesShown: 27,
    timesCorrect: 20,
  },

  // ==================== 6. PYTHON & ALGORITMOS (5) ====================
  {
    id: "py-01",
    stack: "python-algoritmos",
    difficulty: "medium",
    prompt:
      "Qual será a saída impressa no console ao chamar add_item duas vezes sem passar o segundo argumento?",
    codeTemplate: `def add_item(x, items=[]):
    items.append(x)
    return items

print(add_item(1))
print(add_item(2))`,
    variablesSchema: null,
    language: "python",
    options: [
      { id: "a", label: "[1] e depois [2]" },
      { id: "b", label: "[1] e depois [1, 2]" },
      { id: "c", label: "[1, 2] e depois [1, 2]" },
      { id: "d", label: "TypeError: mutable default argument" },
    ],
    correctOptionId: "b",
    explanation:
      "Em Python, valores padrão de argumentos são avaliados apenas UMA vez na definição da função, não a cada chamada.\nPor isso a mesma lista é reutilizada; o padrão seguro é usar items=None e criar [] dentro da função.",
    docUrl:
      "https://docs.python.org/3/tutorial/controlflow.html#default-argument-values",
    authorGithub: "@gabriela_py",
    status: "approved",
    timesShown: 48,
    timesCorrect: 31,
  },
  {
    id: "py-02",
    stack: "python-algoritmos",
    difficulty: "easy",
    prompt:
      "Qual a complexidade de tempo média de buscar uma chave em um dict ou set em Python (x in my_set)?",
    codeTemplate: `seen = set(range(100_000))
exists = 99_999 in seen`,
    variablesSchema: null,
    language: "python",
    options: [
      { id: "a", label: "O(1) em média (tabela hash)" },
      { id: "b", label: "O(n) linear, igual a uma lista" },
      { id: "c", label: "O(log n) por busca binária" },
      { id: "d", label: "O(n log n)" },
    ],
    correctOptionId: "a",
    explanation:
      "Tanto dict quanto set em Python são implementados como tabelas hash, oferecendo busca média O(1).\nEm contraste, x in my_list faz varredura linear O(n).",
    docUrl: "https://wiki.python.org/moin/TimeComplexity",
    authorGithub: "@felipe_algo",
    status: "approved",
    timesShown: 43,
    timesCorrect: 37,
  },
  {
    id: "py-03",
    stack: "python-algoritmos",
    difficulty: "medium",
    prompt:
      "Qual será o valor impresso pela operação de slicing negativo abaixo?",
    codeTemplate: `nums = [10, 20, 30, 40, 50]
print(nums[1:{{end}}])`,
    variablesSchema: {
      end: { type: "choice", values: [3, 4] },
    },
    language: "python",
    options: [
      { id: "a", label: "[20, 30] quando end=3 (o índice final é exclusivo)" },
      { id: "b", label: "Inclui sempre o elemento do índice final {{end}}" },
      { id: "c", label: "Retorna apenas o último elemento" },
      { id: "d", label: "IndexError fora dos limites" },
    ],
    correctOptionId: "a",
    explanation:
      "No slicing lista[inicio:fim] do Python, o início é inclusivo e o fim é exclusivo.\nAssim nums[1:3] pega índices 1 e 2 ([20, 30]) e nums[1:4] pega índices 1, 2 e 3 ([20, 30, 40]).",
    docUrl: "https://docs.python.org/3/tutorial/introduction.html#lists",
    authorGithub: "@gabriela_py",
    status: "approved",
    timesShown: 30,
    timesCorrect: 24,
  },
  {
    id: "py-04",
    stack: "python-algoritmos",
    difficulty: "hard",
    prompt:
      "Em Python, qual é a diferença entre os operadores == e is?",
    codeTemplate: `a = [1, 2, 3]
b = [1, 2, 3]
print(a == b, a is b)`,
    variablesSchema: null,
    language: "python",
    options: [
      { id: "a", label: "True True" },
      { id: "b", label: "True False (== compara valor; is compara identidade na memória)" },
      { id: "c", label: "False True" },
      { id: "d", label: "False False" },
    ],
    correctOptionId: "b",
    explanation:
      "== verifica igualdade de valor entre dois objetos (True), enquanto is verifica se ambos apontam para o mesmo endereço de memória (False).\nUse is apenas para singletons como None (x is None).",
    docUrl: "https://docs.python.org/3/reference/expressions.html#is",
    authorGithub: "@daniel_py",
    status: "approved",
    timesShown: 39,
    timesCorrect: 33,
  },
  {
    id: "py-05",
    stack: "python-algoritmos",
    difficulty: "hard",
    prompt:
      "Qual a complexidade de tempo do algoritmo de Busca Binária em um array ordenado de N elementos?",
    codeTemplate: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target: return mid
        if arr[mid] < target: lo = mid + 1
        else: hi = mid - 1
    return -1`,
    variablesSchema: null,
    language: "python",
    options: [
      { id: "a", label: "O(log n), pois descarta metade do espaço de busca a cada iteração" },
      { id: "b", label: "O(n), pois usa um loop while" },
      { id: "c", label: "O(1) constante" },
      { id: "d", label: "O(n log n)" },
    ],
    correctOptionId: "a",
    explanation:
      "A cada passo, a busca binária divide o intervalo restante pela metade, levando no máximo log2(n) comparações.\nPara 1 milhão de itens ordenados, precisa de no máximo ~20 iterações.",
    docUrl: "https://docs.python.org/3/library/bisect.html",
    authorGithub: "@felipe_algo",
    status: "approved",
    timesShown: 44,
    timesCorrect: 39,
  },

  // ==================== 7. GIT, LINUX & DEVOPS (5) ====================
  {
    id: "git-01",
    stack: "git-linux-docker",
    difficulty: "medium",
    prompt:
      "O que acontece com as alterações do último commit ao rodar git reset --soft HEAD~1?",
    codeTemplate: `git reset --soft HEAD~1`,
    variablesSchema: null,
    language: "bash",
    options: [
      { id: "a", label: "Apaga o commit e descarta todos os arquivos modificados" },
      { id: "b", label: "Desfaz o commit, mas mantém as alterações na Staging Area (index)" },
      { id: "c", label: "Cria um novo commit invertendo as mudanças" },
      { id: "d", label: "Move as alterações para o git stash" },
    ],
    correctOptionId: "b",
    explanation:
      "git reset --soft move apenas o ponteiro da branch para HEAD~1, mantendo todas as modificações prontas para commit no stage.\nÉ ideal para corrigir a mensagem ou agrupar alterações sem perder código.",
    docUrl: "https://git-scm.com/docs/git-reset",
    authorGithub: "@diego_git",
    status: "approved",
    timesShown: 41,
    timesCorrect: 30,
  },
  {
    id: "git-02",
    stack: "git-linux-docker",
    difficulty: "easy",
    prompt:
      "Você já deu push de um commit quebrado na branch main compartilhada com o time. Qual comando é o mais seguro para desfazer?",
    codeTemplate: `# branch main já publicada no origin
git _____ <hash-do-commit>`,
    variablesSchema: null,
    language: "bash",
    options: [
      { id: "a", label: "git reset --hard && git push --force" },
      { id: "b", label: "git revert <hash-do-commit>" },
      { id: "c", label: "git rebase -i HEAD~2" },
      { id: "d", label: "git clean -fd" },
    ],
    correctOptionId: "b",
    explanation:
      "git revert cria um novo commit que desfaz exatamente as alterações do commit alvo sem reescrever o histórico público.\nReescrever histórico na main com reset --hard e force push quebra o repositório local dos colegas.",
    docUrl: "https://git-scm.com/docs/git-revert",
    authorGithub: "@amanda_ops",
    status: "approved",
    timesShown: 46,
    timesCorrect: 40,
  },
  {
    id: "git-03",
    stack: "git-linux-docker",
    difficulty: "medium",
    prompt: "Qual é a diferença prática entre git fetch e git pull?",
    codeTemplate: `git fetch origin
# vs
git pull origin main`,
    variablesSchema: null,
    language: "bash",
    options: [
      {
        id: "a",
        label:
          "git fetch baixa atualizações sem alterar sua branch atual; git pull faz fetch + merge/rebase",
      },
      { id: "b", label: "git fetch envia commits locais; git pull apenas baixa" },
      { id: "c", label: "Ambos fazem exatamente a mesma operação" },
      { id: "d", label: "git fetch só baixa tags e ignora branches" },
    ],
    correctOptionId: "a",
    explanation:
      "git fetch atualiza as referências remotas locais (ex: origin/main) sem tocar no seu working tree.\ngit pull executa git fetch seguido automaticamente de git merge (ou rebase, se configurado).",
    docUrl: "https://git-scm.com/docs/git-fetch",
    authorGithub: "@matheus_sre",
    status: "approved",
    timesShown: 39,
    timesCorrect: 34,
  },
  {
    id: "git-04",
    stack: "git-linux-docker",
    difficulty: "hard",
    prompt:
      "Você executou git reset --hard por engano e perdeu um commit local que não foi enviado ao remoto. Como recuperá-lo?",
    codeTemplate: `git reset --hard HEAD~3
# Ops! Preciso recuperar o hash anterior`,
    variablesSchema: null,
    language: "bash",
    options: [
      { id: "a", label: "É impossível recuperar sem backup externo" },
      {
        id: "b",
        label:
          "Usar git reflog para encontrar o hash antigo e dar checkout/reset nele",
      },
      { id: "c", label: "Rodar git pull --force" },
      { id: "d", label: "Rodar git status --lost" },
    ],
    correctOptionId: "b",
    explanation:
      "O git reflog registra cada movimentação local do HEAD por padrão durante ~90 dias (ou 30 dias para commits inalcançáveis).\nBasta localizar o hash anterior no reflog e restaurar com git reset --hard <hash> ou git checkout -b resgate <hash>.",
    docUrl: "https://git-scm.com/docs/git-reflog",
    authorGithub: "@renata_git",
    status: "approved",
    timesShown: 35,
    timesCorrect: 26,
  },
  {
    id: "git-05",
    stack: "git-linux-docker",
    difficulty: "medium",
    prompt:
      "Em um Dockerfile, por que devemos copiar package.json e rodar install ANTES de copiar todo o código-fonte?",
    codeTemplate: `COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .`,
    variablesSchema: null,
    language: "bash",
    options: [
      { id: "a", label: "Para aproveitar o cache de camadas do Docker e evitar reinstalar dependências a cada edição de código" },
      { id: "b", label: "Porque COPY . . apaga o package.json" },
      { id: "c", label: "Por exigência sintática do Docker Engine" },
      { id: "d", label: "Para reduzir o número de camadas para apenas uma" },
    ],
    correctOptionId: "a",
    explanation:
      "O Docker invalida o cache de uma camada e de todas as subsequentes quando qualquer arquivo copiado muda.\nSeparar manifestos de dependências do código-fonte garante builds muito mais rápidos.",
    docUrl: "https://docs.docker.com/build/cache/optimize/",
    authorGithub: "@igor_devops",
    status: "approved",
    timesShown: 31,
    timesCorrect: 25,
  },

  // ==================== 8. SEGURANÇA WEB & ARQUITETURA (5) ====================
  {
    id: "sec-01",
    stack: "seguranca-arquitetura",
    difficulty: "medium",
    prompt:
      "Qual atributo de cookie impede que scripts JavaScript (document.cookie) leiam o token de sessão em caso de ataque XSS?",
    codeTemplate: `Set-Cookie: session=abc123; Path=/; Secure; SameSite=Lax; _____`,
    variablesSchema: null,
    language: "bash",
    options: [
      { id: "a", label: "HttpOnly" },
      { id: "b", label: "NoScript" },
      { id: "c", label: "ReadOnly" },
      { id: "d", label: "Private" },
    ],
    correctOptionId: "a",
    explanation:
      "Cookies marcados com HttpOnly são enviados automaticamente pelo navegador em requisições HTTP, mas ficam inacessíveis via document.cookie.\nIsso reduz drasticamente o impacto de roubo de sessão via XSS.",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies#security",
    authorGithub: "@helena_sec",
    status: "approved",
    timesShown: 42,
    timesCorrect: 36,
  },
  {
    id: "sec-02",
    stack: "seguranca-arquitetura",
    difficulty: "medium",
    prompt:
      "Qual é a afirmação CORRETA sobre o payload (corpo) de um JWT padrão (JWS) assinado com HS256?",
    codeTemplate: `// Header.Payload.Signature
eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOiI0MiIsInJvbGUiOiJ1c2VyIn0.sig`,
    variablesSchema: null,
    language: "json",
    options: [
      { id: "a", label: "É criptografado e impossível de ler no cliente" },
      { id: "b", label: "É apenas codificado em Base64URL (qualquer pessoa pode ler, mas não alterar sem invalidar a assinatura)" },
      { id: "c", label: "Expira automaticamente ao fechar a aba do navegador" },
      { id: "d", label: "Pode armazenar senhas em texto puro com segurança" },
    ],
    correctOptionId: "b",
    explanation:
      "Um JWT assinado (JWS) garante integridade, NÃO confidencialidade: o payload em Base64URL pode ser decodificado por qualquer pessoa.\nNunca coloque dados sensíveis ou segredos dentro do payload de um JWT.",
    docUrl: "https://datatracker.ietf.org/doc/html/rfc7519",
    authorGithub: "@marcos_appsec",
    status: "approved",
    timesShown: 49,
    timesCorrect: 38,
  },
  {
    id: "sec-03",
    stack: "seguranca-arquitetura",
    difficulty: "hard",
    prompt:
      "Por que CORS (Cross-Origin Resource Sharing) NÃO substitui autenticação ou autorização no backend?",
    codeTemplate: `Access-Control-Allow-Origin: https://bitquiz.dev`,
    variablesSchema: null,
    language: "bash",
    options: [
      { id: "a", label: "CORS é imposto apenas por navegadores; clientes como curl, Postman ou scripts ignoram headers CORS" },
      { id: "b", label: "CORS funciona apenas em requisições GET" },
      { id: "c", label: "CORS bloqueia requisições apenas em HTTPS" },
      { id: "d", label: "CORS impede o envio de headers Authorization" },
    ],
    correctOptionId: "a",
    explanation:
      "CORS é uma política de segurança executada pelo navegador para proteger usuários contra sites maliciosos.\nUm atacante usando curl ou um servidor próprio pode chamar sua API diretamente; validação de sessão/permissão é obrigatória no backend.",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS",
    authorGithub: "@helena_sec",
    status: "approved",
    timesShown: 36,
    timesCorrect: 27,
  },
  {
    id: "sec-04",
    stack: "seguranca-arquitetura",
    difficulty: "easy",
    prompt:
      "Qual prática protege diretamente suas consultas SQL contra ataques de SQL Injection?",
    codeTemplate: `// Nunca concatene input do usuário na string SQL!
db.query("SELECT * FROM users WHERE email = $1", [userEmail]);`,
    variablesSchema: null,
    language: "typescript",
    options: [
      { id: "a", label: "Consultas parametrizadas (Prepared Statements / placeholders como $1)" },
      { id: "b", label: "Validar apenas no frontend com regex" },
      { id: "c", label: "Usar Base64 na query inteira" },
      { id: "d", label: "Trocar SELECT por SELECT DISTINCT" },
    ],
    correctOptionId: "a",
    explanation:
      "Prepared statements separam a estrutura da consulta SQL dos dados enviados pelo usuário.\nMesmo que o input contenha aspas ou comandos SQL, o banco trata o valor estritamente como dado literal.",
    docUrl: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html",
    authorGithub: "@marcos_appsec",
    status: "approved",
    timesShown: 52,
    timesCorrect: 48,
  },
  {
    id: "sec-05",
    stack: "seguranca-arquitetura",
    difficulty: "hard",
    prompt:
      "Qual código de status HTTP é o padrão recomendado para responder quando um cliente ultrapassa o limite de Rate Limiting de uma API?",
    codeTemplate: `HTTP/1.1 _____ Too Many Requests
Retry-After: 60`,
    variablesSchema: null,
    language: "bash",
    options: [
      { id: "a", label: "429" },
      { id: "b", label: "402" },
      { id: "c", label: "503" },
      { id: "d", label: "413" },
    ],
    correctOptionId: "a",
    explanation:
      "O status 429 Too Many Requests sinaliza explicitamente que o cliente excedeu a cota de requisições em um intervalo.\nCombiná-lo com o header Retry-After informa exatamente quando tentar novamente.",
    docUrl: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429",
    authorGithub: "@caio_http",
    status: "approved",
    timesShown: 38,
    timesCorrect: 33,
  },

  // ==================== PENDENTES (Fila de Aprovação /admin) ====================
  {
    id: "pending-jsts-06",
    stack: "javascript-typescript",
    difficulty: "medium",
    prompt: "Qual valor será impresso no console pelo snippet abaixo?",
    codeTemplate: `const a = {{a}};
const b = "{{b}}";
console.log(a + b, a - Number(b));`,
    variablesSchema: {
      a: { type: "int", min: 4, max: 9 },
      b: { type: "int", min: 1, max: 3 },
    },
    language: "typescript",
    options: [
      { id: "a", label: '"{{a}}{{b}}" e {{a - b}}' },
      { id: "b", label: "{{a + b}} e {{a - b}}" },
      { id: "c", label: '"{{a}}{{b}}" e NaN' },
      { id: "d", label: "TypeError em runtime" },
    ],
    correctOptionId: "a",
    explanation:
      'O operador + com uma string realiza concatenação ("{{a}}{{b}}").\nJá Number(b) converte "{{b}}" em número, permitindo a subtração aritmética normal ({{a - b}}).',
    docUrl:
      "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Addition",
    authorGithub: "@sofia_community",
    status: "pending",
    timesShown: 0,
    timesCorrect: 0,
  },
  {
    id: "pending-java-01",
    stack: "python-algoritmos",
    difficulty: "medium",
    prompt:
      "Em Java, por que comparar duas Strings criadas dinamicamente com == pode retornar false mesmo tendo o mesmo texto?",
    codeTemplate: `String a = new String("bitquiz");
String b = new String("bitquiz");
System.out.println(a == b);`,
    variablesSchema: null,
    language: "java",
    options: [
      { id: "a", label: "Porque == compara referências de objeto; para conteúdo use a.equals(b)" },
      { id: "b", label: "Porque Strings em Java são mutáveis" },
      { id: "c", label: "Porque new String() converte para maiúsculas" },
      { id: "d", label: "Não retorna false, sempre imprime true" },
    ],
    correctOptionId: "a",
    explanation:
      "Em Java, == verifica se duas variáveis apontam para a mesma instância na memória.\nPara comparar o conteúdo textual de Strings de forma segura, use sempre a.equals(b).",
    docUrl: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html#equals(java.lang.Object)",
    authorGithub: "@lucas_jvm",
    status: "pending",
    timesShown: 0,
    timesCorrect: 0,
  },
];
