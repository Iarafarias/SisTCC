# TCC Manager Frontend

Frontend completo do sistema TCC Manager, com suporte a tres perfis de acesso.

## Tecnologias

- React
- TypeScript
- React Router
- React Query
- Axios

## Telas implementadas

- Login
- Coordenacao:
  - Dashboard administrativo
  - Usuarios
  - Estatisticas
- Orientador:
  - Dashboard
  - Meus alunos
  - Calendario
  - Reunioes
  - Criar tarefa
- Aluno:
  - Dashboard
  - Minhas reunioes
  - Minhas tarefas
  - Calendario

## Execucao

```bash
npm install
npm run dev
```

## Backend esperado

A API backend deve estar rodando em `http://localhost:3000`.

Opcionalmente, ajuste a URL via `.env`:

```env
VITE_API_URL=http://localhost:3000
```
