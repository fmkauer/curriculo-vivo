# Planeja UFRGS

Planeja UFRGS é uma ferramenta open source para ajudar estudantes a montar o próximo semestre na UFRGS. Ela reúne currículo, pré-requisitos e oferta de turmas para sugerir combinações sem choque de horário e acompanhar o progresso no curso.

O foco atual é o curso de Engenharia de Produção da UFRGS. O projeto é comunitário e não possui vínculo oficial com a Universidade. Sempre confirme currículo, pré-requisitos, vagas e horários nos sistemas oficiais antes de efetuar a matrícula.

## O que a aplicação faz

- consulta disciplinas por nome, código, natureza e disponibilidade;
- verifica pré-requisitos e créditos mínimos;
- cria combinações de turmas sem conflito e as ordena por menos dias e janelas;
- permite escolher turmas manualmente e visualizar a semana em calendário;
- acompanha o progresso por bloco curricular;
- permite marcar disciplinas cursadas manualmente ou importar o PDF “Histórico do Curso” do Portal do Aluno;
- reconhece disciplinas aprovadas, matriculadas e com liberação de crédito;
- oferece contas de usuário para persistir o perfil acadêmico e o plano semestral.

## Como usar

Para experimentar o planejador publicamente, abra a aplicação e informe as disciplinas já cursadas. Você pode selecioná-las uma a uma ou importar o PDF do seu Histórico do Curso. Revise o resultado da importação: códigos antigos, equivalências curriculares e informações do documento podem exigir ajustes manuais.

Depois, escolha as disciplinas pretendidas e deixe o planejador gerar opções de turmas. Use o calendário para comparar os horários e salve a combinação que prefere.

## Desenvolvimento local

### Pré-requisitos

- Node.js 22 ou superior;
- npm;
- PostgreSQL 17, apenas para autenticação e persistência de dados.

O catálogo e o planejador podem ser explorados sem banco de dados:

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

### Ambiente completo

Para desenvolver autenticação e persistência, crie um arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Defina uma `DATABASE_URL` que aponte para seu PostgreSQL e use um `BETTER_AUTH_SECRET` aleatório com pelo menos 32 caracteres. Em seguida, aplique as migrations e inicie a aplicação:

```bash
npm run db:migrate
npm run dev
```

Como alternativa, o `docker compose` inicia PostgreSQL, aplica migrations e executa a aplicação:

```bash
cp .env.example .env
# ajuste POSTGRES_PASSWORD e BETTER_AUTH_SECRET no .env
docker compose up --build
```

## Comandos úteis

```bash
npm run dev          # servidor de desenvolvimento
npm test             # testes
npm run build        # build de produção
npx tsc --noEmit     # checagem de tipos
npm run check        # lint e formatação com Biome
npm run db:generate  # gera uma migration após mudar o schema
npm run db:migrate   # aplica migrations pendentes
```

## Dados do currículo e da oferta

Os dados públicos ficam versionados em `data/`:

```text
data/
├── courses/ufrgs/engenharia-de-producao/
│   ├── course.json
│   └── curricula/2026-1.json
└── offerings/ufrgs/engenharia-de-producao/2026-2.json
```

A aplicação lê a projeção em `src/data/generated/catalog.json`. Ao alterar dados curriculares, mantenha esse catálogo sincronizado e valide o comportamento com os testes.

O campo `aliases` do currículo é reservado exclusivamente para códigos diferentes da mesma disciplina. Não adicione como alias códigos de componentes distintos, mesmo quando tenham nomes parecidos ou relação de pré-requisito: isso faz a importação do histórico unir disciplinas indevidamente.

## Arquitetura

- TanStack Start e React;
- Tailwind CSS e componentes baseados em shadcn/ui;
- PDF.js para leitura do histórico;
- Better Auth para autenticação;
- Drizzle ORM e PostgreSQL para persistência;
- Vitest para testes;
- Nitro/Node no servidor de produção.

## Como contribuir

Contribuições são bem-vindas, especialmente para corrigir dados curriculares, ampliar o suporte a cursos e melhorar o planejamento.

1. Abra uma issue para discutir mudanças grandes, novas fontes de dados ou regras acadêmicas ambíguas.
2. Faça um fork e crie uma branch descritiva a partir de `master`.
3. Faça mudanças pequenas e focadas. Para alterações em dados, registre a fonte e confira códigos, créditos, pré-requisitos e equivalências.
4. Execute `npm run check`, `npx tsc --noEmit` e `npm test`.
5. Envie um pull request explicando o problema, a solução e como ela foi validada.

Não inclua informações pessoais, históricos acadêmicos, credenciais, arquivos `.env` ou tokens nos commits e pull requests.

## Licença

Este repositório ainda não declara uma licença. Antes de reutilizar o código fora das condições padrão de copyright, abra uma issue para alinhar o licenciamento.
