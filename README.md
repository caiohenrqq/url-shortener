<div align="center">

# url-shortener

**Turn a long URL into a 6-character short link that redirects to it.**

A Spring Boot API and a terminal-styled React app, kept deliberately small.

[![java](https://img.shields.io/badge/java-17%2B-ed8b00)](https://openjdk.org/)
[![spring boot](https://img.shields.io/badge/spring%20boot-4-6db33f)](https://spring.io/projects/spring-boot)
[![react](https://img.shields.io/badge/react-19%20%2B%20vite-61dafb)](https://react.dev/)
[![license](https://img.shields.io/github/license/caiohenrqq/url-shortener)](LICENSE)

<img src="https://github.com/user-attachments/assets/094e42ae-520a-4ada-9970-57230f3e1d9b" alt="Pasting a long URL into the terminal-styled app and getting a short link back" width="900">

</div>

```console
$ curl -s -X POST localhost:4000/api/urls -H 'Content-Type: application/json' -d '{"url":"https://example.com/a/very/long/path"}'
{"shortUrl":"http://localhost:4000/aZ3k9Q"}

$ curl -sI localhost:4000/aZ3k9Q | head -2
HTTP/1.1 302
Location: https://example.com/a/very/long/path
```

## Why

A URL shortener is a small problem that still touches the whole stack: an API contract, persistence with a uniqueness constraint, HTTP redirects and a client. This project covers each of those with a standard layered Spring Boot setup, without anything extra.

## Features

- **Short codes:** 6 random characters from `A–Z`, `a–z` and `0–9`, which gives about 56.8 billion possible codes.
- **Real redirects:** visiting a short link answers `302 Found` with the original URL in `Location`.
- **Layered backend:** controller, service, repository and entity, with Spring Data JPA.
- **Zero setup database:** H2 in memory, with its web console enabled for inspection.
- **Terminal-styled client:** the React app shows each request as a log line, including failures.

## Requirements

- Java 17 or newer. Maven comes with the wrapper (`./mvnw`).
- [Bun](https://bun.sh/), for the client.

## Quick start

```sh
git clone https://github.com/caiohenrqq/url-shortener.git
cd url-shortener

./mvnw spring-boot:run          # API on http://localhost:4000

cd front-end                    # in a second terminal
bun install
bun dev                         # client on http://localhost:5173
```

## Usage

| Endpoint | What it does |
|---|---|
| `POST /api/urls` | Body `{ "url": "…" }`; answers `{ "shortUrl": "http://localhost:4000/<code>" }` |
| `GET /{code}` | Redirects to the original URL with `302 Found` |
| `GET /h2-console` | H2's web console (JDBC URL `jdbc:h2:mem:testdb`, user `sa`, password `password`) |

## How it works

```text
src/main/java/com/example/urlshortener/
├── controller/UrlController.java   POST /api/urls and GET /{code}
├── service/UrlService.java         generates the code, looks it up
├── repository/UrlRepository.java   Spring Data JPA, findByShortCode
└── entity/UrlEntity.java           id, originalUrl, shortCode (unique), createdAt
front-end/                          React 19 + Vite + TypeScript client
```

1. The client posts the long URL to `POST /api/urls`.
2. `UrlService` draws a 6-character code and saves it with the URL. The `shortCode` column is unique, so the database refuses a duplicate.
3. `GET /{code}` looks the code up and answers with a redirect.

## Known limitations

These are on purpose for a small project, and they're the next steps if it grows:

- **Data is lost on restart,** since H2 runs in memory. Pointing `spring.datasource.url` at PostgreSQL fixes it.
- **A code collision fails the request** instead of drawing a new code.
- **URLs aren't validated,** and an unknown code returns a server error instead of a 404.
- **Hosts are hard-coded:** the API builds short links on `http://localhost:4000` and only allows CORS from `http://localhost:5173`.

## License

[MIT](LICENSE)
