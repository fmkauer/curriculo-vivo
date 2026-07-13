# Planeja UFRGS

Protótipo full-stack e open source para planejamento de grades acadêmicas. O foco inicial é Engenharia de Produção da UFRGS.

## O que já funciona

- currículo completo com 78 componentes e oferta 2026/2 com 138 turmas;
- filtros por nome, código, natureza e disponibilidade;
- verificação de pré-requisitos;
- geração de combinações de turmas sem conflito;
- ordenação por menos dias e menos janelas;
- escolha manual de turma;
- calendário semanal e progresso por bloco;
- rascunho local para visitantes;
- onboarding obrigatório para uma conta sem perfil;
- seleção manual das disciplinas concluídas por etapa;
- importação do PDF “Histórico do Curso” diretamente no navegador;
- disciplinas aprovadas, matriculadas e liberadas com crédito pré-marcadas;
- cadastro e login com usuário e senha via Better Auth;
- senha mínima de 6 caracteres;
- solicitação de reset com token registrado no log da aplicação;
- PostgreSQL, migrations Drizzle e plano semestral por usuário;
- imagem Docker e stack Docker Compose para Coolify.

> Este projeto é comunitário e não tem vínculo oficial com a UFRGS. Os dados do protótipo precisam ser conferidos antes de decisões de matrícula.

## Desenvolvimento sem banco

O planejador público funciona sem PostgreSQL:

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. Cadastro, login e persistência na nuvem exigem o banco.

## Desenvolvimento completo com Docker

```bash
cp .env.example .env
```

Edite `.env`, especialmente `POSTGRES_PASSWORD` e `BETTER_AUTH_SECRET`, e execute:

```bash
docker compose up --build
```

Somente o serviço `app` deve receber um domínio no Coolify. O PostgreSQL não publica portas no host.

## Reset de senha

O usuário solicita o reset em `/entrar`. O Better Auth grava uma linha JSON no log do container `app`:

```json
{"event":"password_reset_requested","username":"aluno","resetUrl":"https://...","resetToken":"..."}
```

O administrador deve enviar ao usuário somente o `resetUrl`. O token é de uso único e temporário. Como o token concede acesso à conta, restrinja o acesso aos logs e configure retenção curta no Coolify.

## Deploy no Coolify

1. Crie um recurso a partir do repositório usando o build pack Docker Compose.
2. Configure as variáveis obrigatórias detectadas no `docker-compose.yml`.
3. Use uma URL pública HTTPS em `BETTER_AUTH_URL`.
4. Use a mesma origem em `BETTER_AUTH_TRUSTED_ORIGINS`.
5. Atribua o domínio apenas ao serviço `app`, porta interna `3000`.
6. Habilite backup do volume `postgres_data` para armazenamento externo.
7. Faça o primeiro deploy; o serviço `migrate` aplica as migrations antes de iniciar o app.

Não configure redes customizadas: o Coolify cria a rede isolada da stack.

## Dados abertos

```text
data/
├── courses/ufrgs/engenharia-de-producao/
│   ├── course.json
│   └── curricula/2024-1.json
└── offerings/ufrgs/engenharia-de-producao/2026-2.json
```

O catálogo público completo fica nos JSONs versionados em `data/`. A aplicação consome a projeção gerada em `src/data/generated/catalog.json`.

### Normalizações conhecidas

Os arquivos fornecidos tinham códigos antigos ou incorretos. O catálogo preserva aliases para reconhecer históricos e ofertas antigas:

- Engenharia da Qualidade A: `MAT01355` → `ENG09008`;
- Sistemas de Produção: `ENG09X14` → `ENG09059`;
- Sistemas de Produção Enxuta: `ENG09X15` → `ENG09060`;
- Planejamento e Controle da Produção: `ENG09043` → `ENG09061`;
- Processos da Indústria Química: `ENG07015` → `ENG07024`;
- Tópicos Jurídicos e Sociais: `DIR04016` → `DIR04423`.

`ENG09074` foi corrigida para 60 horas e 4 créditos. `ENG09032` foi normalizada para 4 créditos.

## Comandos

```bash
npm test            # regras do motor
npm run build       # build de produção
npx tsc --noEmit    # tipos
npm run db:generate # nova migration
npm run db:migrate  # aplicar migrations
```

## Arquitetura

- TanStack Start + React;
- Tailwind CSS e componentes no padrão shadcn/ui;
- Better Auth;
- Drizzle ORM;
- PostgreSQL 17;
- Vitest;
- Nitro/Node para produção.
