# AGENTS.md

## Sobre o projeto

Reimplementação do [TabNews](https://tabnews.com.br) feita para o [curso.dev](https://curso.dev) usando agentes de IA. O projeto avança acompanhando as aulas do curso.

## Stack

- **Next.js** com **App Router** (pasta `app/`) e **React**.
- **JavaScript** puro (sem TypeScript).
- A versão do Next.js é fixa (sem `^`) no `package.json` para acompanhar o curso. Não atualize dependências sem pedido explícito.

## Comandos

Os scripts disponíveis estão no `package.json`. Os principais:

- `npm run dev`, `npm run build` e `npm start`: desenvolvimento, build e produção.
- `npm run lint`: ESLint (lógica do código). `npm run lint:fix` corrige o que for automático.
- `npm run format`: Prettier reescreve os arquivos. `npm run format:check`: só confere.
- `npm run services:up`, `services:stop` e `services:down`: sobem, param e removem o Postgres local (Docker, `infra/compose.yaml`, credenciais fictícias em `.env.development`).
- `npm test`: sobe o Postgres, faz o build, sobe o `next start` na porta 3100 (mude com `TEST_PORT`), roda os testes do Vitest em `tests/` contra o servidor e o desliga no fim.

Antes de abrir um pull request, rode `npm run lint`, `npm run format:check` e `npm test`; são os mesmos checks que o CI exige.

## Convenções

- Código, textos da interface e mensagens de commit em **português**.
- Mensagens de commit no formato `Área: descrição no presente` (ex.: `Site: adiciona a página de login`), com um corpo explicando o porquê.
- Toda rota precisa de um teste E2E em `tests/` que faz a requisição HTTP para o servidor de verdade (o `next start` do `npm test`), que por sua vez usa o banco de verdade. Nada de mock do banco ou do servidor; quando o teste conferir dados do banco, compare com o que o próprio banco responde em vez de valores fixos. Os testes de API ficam espelhando o caminho da rota, ex.: `tests/api/v1/status/get.test.js` para `GET /api/v1/status`.
- O `.env.development` é versionado e o repositório é público: ele só pode ter credenciais fictícias de desenvolvimento, nunca valores reais.
- A branch `main` é protegida: todo trabalho vai em branch própria e entra por pull request, só depois que os checks passarem.
- Nunca contorne os checks (`--no-verify`, desligar regra, editar workflow) só para fazer algo passar. Se uma regra atrapalha de verdade, avise e proponha a mudança.
