# catch-the-bugs

Mini jogo web full-stack em Docker: o jogador caça bugs na tela, soma pontos por clique e vê o resultado final em um leaderboard salvo em memória no backend.

## Estrutura

```text
catch-the-bugs/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       └── index.js
└── frontend/
    ├── Dockerfile
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── styles.css
```

## Como rodar

1. Garanta que Docker e Docker Compose estejam instalados.
2. Na raiz do projeto, execute:

```bash
docker compose up --build
```

3. Abra o jogo em:

```text
http://localhost:5173
```

O backend ficará disponível em:

```text
http://localhost:3001
```

## O que o jogo faz

- pede o nome do jogador na tela inicial
- inicia uma partida de 30 segundos
- mostra bugs em posições aleatórias dentro da área do jogo
- soma 1 ponto por clique em um bug
- encerra a partida quando o tempo acaba
- envia o score ao backend
- exibe a pontuação final
- carrega e mostra o leaderboard com os 10 melhores scores
- permite jogar novamente

## Backend

Tecnologias:

- Node.js
- Express

Endpoints:

- `GET /health` retorna `{ "status": "ok" }`
- `GET /leaderboard` retorna a lista de scores em ordem decrescente
- `POST /score` recebe `{ "name": string, "score": number }` e salva em memória

Regras:

- armazenamento apenas em memória
- mantém somente os 10 melhores scores
- CORS habilitado para o frontend

## Frontend

Tecnologias:

- React
- Vite

O frontend usa `VITE_API_URL` para falar com o backend. No Docker Compose, essa variável aponta para `http://localhost:3001`.

## Observações

- O leaderboard é temporário e some se o backend reiniciar.
- O projeto foi pensado para ser simples, legível e fácil de entender.
