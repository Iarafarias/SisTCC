# Endpoints usados pela Coordenação

Esta documentação lista os endpoints que a interface da Coordenação consome, métodos HTTP, parâmetros relevantes e nível de permissão.

- `POST /users`
  - Descrição: Cria um novo usuário (coordenação cria administradores, orientadores e alunos).
  - Body: `{ name, email, password, role }`
  - Respostas: `201` usuário criado; `409` conflito de e-mail.
  - Permissão: `COORDINATION` (requer autenticação JWT).

- `GET /students`
  - Descrição: Lista alunos com paginação e filtros.
  - Query params: `page`, `limit`, `search`, `status`, `advisorId`
  - Resposta: `{ data: Student[], meta: { page, limit, total, totalPages } }`
  - Permissão: `COORDINATION` (listagem administrativa) e `ADVISOR` (meus alunos) conforme backend.

- `GET /advisors`
  - Descrição: Lista orientadores com paginação e filtros.
  - Query params: `page`, `limit`, `search`, `userId`, `sortBy`, `sortOrder`
  - Resposta: `{ data: Advisor[], meta: { page, limit, total, totalPages } }`
  - Permissão: `COORDINATION` e `ADVISOR`.

- `POST /advisors`
  - Descrição: Cria um orientador (vincula um `userId` como orientador).
  - Body: `{ userId, expertiseArea?, maxAdvisees? }`
  - Resposta: `201` orientador criado; validação com `class-validator`.
  - Permissão: `COORDINATION`.

- `GET /advisors/:id`
  - Descrição: Retorna detalhes de um orientador, incluindo `user` e `students`.
  - Permissão: `COORDINATION`, `ADVISOR`.

- `PATCH /advisors/:id`
  - Descrição: Atualiza campos do orientador (`expertiseArea`, `maxAdvisees`).
  - Permissão: `COORDINATION`.

- `DELETE /advisors/:id`
  - Descrição: Remove orientador.
  - Permissão: `COORDINATION`.

- `GET /dashboard/stats`
  - Descrição: Estatísticas gerais (totais de alunos, orientadores, reuniões, tarefas).
  - Permissão: `COORDINATION`.

- `GET /dashboard/coordination`
  - Descrição: Visão consolidada para o painel da coordenação. Retorna resumo (`summary`), lista de `advisors` com contagens e detalhamento `meetingsByStatus` e `tasksByStatus` por orientador, e `studentsByAdvisor`.
  - Permissão: `COORDINATION`.


> Observação: Todos os endpoints requerem autenticação via `Authorization: Bearer <token>` e são protegidos por guardas (`JwtAuthGuard`, `RolesGuard`). Verifique o Swagger gerado no backend para detalhes adicionais.
