Crie um projeto completo chamado "catch-the-bugs", um mini jogo web full-stack que rode 100% em Docker usando Docker Compose.

Objetivo:
Criar um jogo simples chamado "Catch the Bugs". O jogador vê pequenos bugs aparecendo aleatoriamente na tela e precisa clicar neles para ganhar pontos antes do tempo acabar. Ao final da partida, o score é enviado para o backend e aparece em um leaderboard.

Requisitos gerais:
- O projeto deve ter backend e frontend separados.
- Tudo deve rodar com um único comando: docker compose up --build
- Não dependa de banco de dados externo. Use armazenamento em memória no backend.
- Inclua README.md com instruções claras.
- Inclua uma estrutura de arquivos organizada.
- O código deve ser simples, legível e bem comentado nos pontos principais.
- O app deve funcionar localmente em http://localhost:5173

Backend:
- Use Node.js com Express.
- Rode na porta 3000.
- Crie os endpoints:
  - GET /health retorna { "status": "ok" }
  - GET /leaderboard retorna a lista dos melhores scores, ordenada do maior para o menor.
  - POST /score recebe JSON com { "name": string, "score": number } e salva o resultado em memória.
- Mantenha apenas os 10 melhores scores.
- Configure CORS para permitir chamadas do frontend.
- Inclua package.json e Dockerfile.

Frontend:
- Use React com Vite.
- Rode na porta 5173.
- A tela inicial deve pedir o nome do jogador.
- Ao iniciar o jogo:
  - duração da partida: 30 segundos
  - bugs aparecem em posições aleatórias dentro da área do jogo
  - ao clicar em um bug, o jogador ganha 1 ponto
  - o bug deve desaparecer e outro deve aparecer em nova posição
- Ao terminar o tempo:
  - envie o score para POST /score
  - mostre a pontuação final
  - mostre o leaderboard vindo do backend
  - permita jogar novamente
- Use CSS simples, moderno e agradável.
- O jogo deve ter um visual divertido, com emojis ou formas simples para representar os bugs.
- Inclua tratamento básico de erro caso o backend não responda.

Docker:
- Crie um docker-compose.yml na raiz.
- O frontend deve se comunicar com o backend usando a URL correta dentro do ambiente Docker.
- Exponha:
  - frontend: 5173
  - backend: 3000

Entregue:
- A árvore de arquivos do projeto.
- O conteúdo completo de cada arquivo.
- Instruções finais para rodar o projeto.