<h1>
  <img src="./public/icon.svg" alt="BitQuiz" width="56" align="absmiddle" />
  &nbsp;BitQuiz
</h1>

> **Aprenda um bit de cada vez.**  
> Plataforma web colaborativa *"de Dev para Dev"* focada em **Simulados de Entrevista Técnica e Desafios Rápidos de Programação** (15 segundos por questão), com zero fricção na entrada e 100% gratuita.

![Next.js App Router](https://img.shields.io/badge/Next.js-App%20Router-0B0F17?style=for-the-badge&logo=next.js&logoColor=D9F99D)
![TypeScript](https://img.shields.io/badge/TypeScript-5-0B0F17?style=for-the-badge&logo=typescript&logoColor=38BDF8)
![PostgreSQL + Drizzle ORM](https://img.shields.io/badge/PostgreSQL-Drizzle%20ORM-0B0F17?style=for-the-badge&logo=postgresql&logoColor=D9F99D)
![Better-Auth + GitHub](https://img.shields.io/badge/Better--Auth-GitHub%20OAuth-0B0F17?style=for-the-badge&logo=github&logoColor=FAFAFA)
![Tailwind + shadcn/ui](https://img.shields.io/badge/Tailwind%20%2B%20shadcn%2Fui-Zinc%20%2B%20Indigo-0B0F17?style=for-the-badge&logo=tailwindcss&logoColor=6366F1)
![Bun](https://img.shields.io/badge/Bun-Package%20Manager-0B0F17?style=for-the-badge&logo=bun&logoColor=D9F99D)

---

## Preview da Plataforma

> 📸 *Adicione os screenshots em `docs/` (veja [`docs/README.md`](./docs/README.md)) e descomente as imagens abaixo para exibi-las diretamente no repositório.*

<!--
| Home Page | Partida Cronometrada (15s) |
| :---: | :---: |
| ![Home Page do BitQuiz](docs/preview-home.png) | ![Motor de Partida Cronometrada do BitQuiz](docs/preview-quiz.png) |
-->

- `docs/preview-home.png` — Home Page (*Hero + 8 Trilhas Técnicas*)
- `docs/preview-quiz.png` — Motor de partida cronometrada (15s) com syntax highlight e feedback server-side

---

## Funcionalidades

- **Zero Fricção na Entrada:** Visitantes iniciam qualquer simulado ou desafio na hora, sem precisar criar conta. O GitHub OAuth é usado apenas para ranking semanal, histórico e envio de novas perguntas.
- **8 Trilhas Técnicas Completas:**
  1. `fundamentos-web` — *Fundamentos Web (HTML, CSS & Browser)*
  2. `javascript-typescript` — *JavaScript & TypeScript*
  3. `react-nextjs` — *React & Next.js*
  4. `nodejs-apis` — *Node.js, REST & GraphQL*
  5. `sql-banco-de-dados` — *SQL & Banco de Dados*
  6. `python-algoritmos` — *Python & Estruturas de Dados*
  7. `git-linux-docker` — *Git, Linux & DevOps*
  8. `seguranca-arquitetura` — *Segurança Web & Arquitetura*
- **Catálogo `/desafios` & Desafio Relâmpago:** Filtragem por trilha/stack, dificuldade (*Fácil*, *Médio*, *Difícil*) e busca rápida por tecnologia, com botão **⚡ Desafio Relâmpago** (5 questões aleatórias do filtro atual).
- **Motor 100% Server-Side + Questões Parametrizadas:**
  - `correctOptionId`, explicação e `docUrl` nunca são enviados ao cliente antes da resposta.
  - Placeholders dinâmicos (`{{var}}`) e embaralhamento das alternativas por sessão (`match_sessions`), priorizando questões ainda não respondidas pelo usuário/visitante.
  - **Anti-cola leve (`visibilitychange` / `blur`)** registrando trocas de aba durante a contagem de 15s.
- **Raio-X Final da Partida:** Pontuação (base + bônus de velocidade), tempo médio por questão, precisão (%), destaque dos erros com link para documentação oficial e crédito `Criada por @authorGithub`.
- **Modo Desafio Assíncrono / Duel (`/vs/[slug]`):** Gere um link de desafio a partir de qualquer partida para que outro dev jogue exatamente as mesmas questões e variáveis dinâmicas e compare o placar lado a lado.
- **Submissão Colaborativa (`/enviar`) & Curadoria (`/admin`):** Usuários autenticados via GitHub enviam novas pegadinhas (`status: "pending"`) que vão direto para a fila de aprovação do painel `/admin` (protegido via GitHub OAuth contra `ADMIN_GITHUB_HANDLE` / `ADMIN_EMAIL`), além de importação em lote JSON.
- **Ranking Semanal (`/ranking`):** Top 20 devs da semana ordenados por pontuação e precisão.
- **Monetização Sem Paywall:** 100% gratuito, com modal discreto **"☕ Pague-me um Café"** (copiar chave Pix + link de apoio).

---

## Identidade Visual (Dark Dev / Terminal Moderno)

O design system combina a base escura de alto contraste do BitQuiz com **shadcn/ui (Base Color: Zinc, Theme: Indigo)**:

| Token / Uso | Cor | Aplicação |
| :--- | :--- | :--- |
| Fundo Principal (`--background`) | `#0B0F17` | Canvas principal da aplicação e inputs internos |
| Superfície de Cards (`--card` / `--popover`) | `#111827` | Cards de trilhas, modais, tabelas e containers |
| Borda Sutil (`--border`) | `#1F2937` | Bordas de cards, divisores e inputs (hover `#374151`) |
| Destaque Primário CTA (`--brand-lime`) | `#D9F99D` | Botões principais (texto `#0B0F17`), selos e badges ativos |
| Tema de Foco & Seleção (`--primary` / `--ring`) | `#6366F1` (Indigo) | Anéis de foco (`focus-visible`), `Select` e `RadioGroup` |
| Texto Primário / Secundário (Zinc) | `#FAFAFA` / `#A1A1AA` | Títulos, enunciados, descrições e metadados |

---

## Setup Local (Docker + Bun + Drizzle)

### 1. Clone o repositório e configure as variáveis de ambiente

```bash
git clone https://github.com/LucasGabrielGit/bitquiz.git
cd bitquiz
cp .env.example .env
```

Preencha no `.env` as variáveis necessárias:

| Variável | Descrição |
| :--- | :--- |
| `DATABASE_URL` | String de conexão PostgreSQL (padrão compatível com o `docker-compose.yml`: `postgresql://bitquiz:bitquiz_dev@localhost:5432/bitquiz`) |
| `BETTER_AUTH_SECRET` | Segredo aleatório (32+ caracteres) para assinatura de sessões do Better-Auth |
| `BETTER_AUTH_URL` | URL base da aplicação (ex: `http://localhost:3000`) |
| `GITHUB_CLIENT_ID` | Client ID do GitHub OAuth App |
| `GITHUB_CLIENT_SECRET` | Client Secret do GitHub OAuth App |
| `ADMIN_GITHUB_HANDLE` | Handle do GitHub autorizado a acessar `/admin` e `/api/admin/*` |
| `ADMIN_EMAIL` | *(Opcional)* E-mail do administrador caso valide por e-mail |
| `NEXT_PUBLIC_PIX_KEY` | Chave Pix exibida no modal **"☕ Pague-me um Café"** |
| `NEXT_PUBLIC_COFFEE_URL` | Link externo de apoio exibido no modal **"☕ Pague-me um Café"** |

> 💡 **Dica:** Para testar rapidamente o motor do quiz em memória sem banco, você pode iniciar o app diretamente com `bun install && bun run dev`. Para persistência completa, ranking, duels e GitHub OAuth, siga os passos com Docker abaixo.

### 2. Suba o PostgreSQL com Docker

```bash
docker compose up -d
```

### 3. Instale as dependências, sincronize o schema e popule o seed

```bash
bun install
bun run db:push
bun run db:seed
```

### 4. Inicie o servidor de desenvolvimento

```bash
bun run dev
```

Acesse **`http://localhost:3000`**.

---

## Guia de Contribuição Colaborativa

Existem duas formas de contribuir com o **BitQuiz**:

### 1. Enviando novas pegadinhas técnicas pela plataforma
1. Acesse **`/enviar`** (ou clique em **Enviar Pegadinha** no rodapé) e entre com sua conta do **GitHub**.
2. Escolha a trilha, dificuldade e linguagem (`typescript`, `jsx`, `css`, `sql`, `python`, `java`, `bash` ou `json`).
3. Escreva um snippet curto (ideal para leitura em até 15s), 4 alternativas objetivas, explicação técnica em 2 linhas e o link da documentação oficial.
4. Sua questão entra na fila de moderação com seu `@github_handle` creditado automaticamente após aprovação em `/admin`.

### 2. Contribuindo com código via Pull Request
1. Faça um fork do projeto e crie uma branch para sua feature/fix (`git checkout -b feat/minha-melhoria`).
2. Rode as verificações antes de abrir o PR:
   ```bash
   ./node_modules/.bin/tsc --noEmit
   bun run lint
   bun run build
   ```
3. Abra seu Pull Request descrevendo claramente o problema resolvido e o comportamento esperado.
