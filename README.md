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
- salva o histórico na conta de usuário e mantém o rascunho de cada semestre no navegador.

## Como usar

Para experimentar o planejador publicamente, abra a aplicação e informe as disciplinas já cursadas. Você pode selecioná-las uma a uma ou importar o PDF do seu Histórico do Curso. Revise o resultado da importação: códigos antigos, equivalências curriculares e informações do documento podem exigir ajustes manuais.

Depois, escolha as disciplinas pretendidas e deixe o planejador gerar opções de turmas. Use o calendário para comparar os horários ou a lista por dia. O navegador salva a combinação escolhida automaticamente.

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

O planejador lê os arquivos versionados em `data/` diretamente, por meio de [catalog.ts](src/data/catalog.ts). A oferta ativa de Engenharia de Produção é [2027-1](data/offerings/ufrgs/engenharia-de-producao/2027-1.json). O [currículo 2026-1](data/courses/ufrgs/engenharia-de-producao/curricula/2026-1.json) continua sendo a base de pré-requisitos. A oferta 2026-2 permanece arquivada.

### Atualização da oferta

1. No [Portal do Aluno](https://www1.ufrgs.br/intranet/portal/public/index.php?cods=1,1,1,224), abra “Horários e Vagas por Grupo de Matrícula”. Selecione Engenharia de Produção e o período desejado. Salve a página com a tabela carregada em uma pasta privada fora do repositório. O HTML pode conter dados pessoais.
2. Execute `node scripts/import-offering.mjs "/caminho/relatorio.html" 2027-1` com o período desejado. O importador confere o grupo e o período, usa a data do relatório e extrai apenas os campos da oferta. As vagas são as oferecidas ao grupo de matrícula, não o saldo disponível.
3. Ao trocar o período, ajuste o import da oferta em `src/data/catalog.ts`. Confira os códigos, as turmas, os horários e os totais contra o portal antes de atualizar os testes. Execute `npm test`, `npx tsc --noEmit` e `npm run build`.

### Correspondência curricular

O relatório curricular da UFRGS de Engenharia de Produção de 2026/1 (curso 322, currículo 211) registra ENG09062 para Gerenciamento Ágil de Projetos, DIR04016 como equivalente de DIR04423 e dois grupos de alternativas de matemática. O campo `aliases` preserva os códigos anteriores da mesma disciplina, inclusive ENG09X13 nos históricos salvos. Não adicione disciplinas distintas como aliases.

O campo `alternatives` agrupa as opções presencial e EAD de Álgebra Linear I (MAT01355 e MAT01214) e Cálculo Numérico (MAT01169 e MAT01215). Cada grupo satisfaz um único requisito e conta créditos uma só vez. As turmas mantêm o código e o horário originais do portal.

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
