# node-mongo-devops

Simple notes app (Node.js, Express, MongoDB) for MCA523-5 DevOps, Question 3.
Sharon Mathew | 2547247

## Run with Docker Compose

    docker compose up -d
    docker compose ps

Open http://localhost:3000

| Route | Purpose |
|---|---|
| `GET /` | Web page listing notes |
| `GET /notes` | Notes as JSON |
| `POST /notes` | Add a note, body `{"text": "..."}` |
| `DELETE /notes/:id` | Delete a note |
| `GET /health` | 200 if MongoDB is connected, else 503 |

`docker compose down` keeps the data. `docker compose down -v` deletes it.

## Develop

    npm ci
    npm run build
    npm test
