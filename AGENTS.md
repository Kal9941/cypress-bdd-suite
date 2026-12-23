# AGENTS.md

Este projeto guarda as regras, o estado e as lições para agentes de código em [`.agents/`](.agents/AGENTS.md). Este arquivo só aponta para lá: nunca acrescente uma regra aqui.

- **Sessão principal, antes da primeira tarefa:** rode a skill `inicia-contexto-projeto` (em inglês: `init-project-context`). Se a ferramenta não tem skills → leia `.agents/AGENTS.md`, `.agents/ROADMAP.md` e `.agents/PROJECT_CONTEXT.md` até a linha `<!-- fim-quente -->` (ou `<!-- end-hot -->`), e nada abaixo dela.
- **Depois:** abra uma seção abaixo dessa linha só quando o Mapa de leitura do arquivo mandar.
- **Subagente:** não rode a inicialização. Siga a tarefa recebida e abra só as seções que ela citar.
