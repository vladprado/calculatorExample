# Sumwise Calculator

A responsive React + TypeScript calculator backed by a Spring Boot REST API. Arithmetic is performed by the backend; the frontend validates input, sends requests, and presents results and API errors.

## Requirements

- Java 25
- Node.js 22+ and npm
- Docker and Docker Compose (optional)

## Run locally

Start the API in one terminal:

```bash
cd calculator-api
./mvnw spring-boot:run
```

In another terminal, install frontend dependencies and start Vite:

```bash
cd calculator-frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. Its `/api` proxy forwards requests to `http://localhost:8080`.

## API

`POST /api/calculator/{operation}` accepts a JSON request and returns the operation, operands, and result. Binary operations require `left` and `right`; `sqrt` accepts only `left`.

```bash
curl -X POST http://localhost:8080/api/calculator/add \
  -H 'Content-Type: application/json' \
  -d '{"left": 12.5, "right": 3}'
```

```json
{
  "operation": "add",
  "operands": [12.5, 3],
  "result": 15.5
}
```

Supported operations: `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt`, and `percentage`. Percentage calculates `left × right / 100`. Power exponents must be whole numbers from -1000 to 1000. Division by zero, negative square roots, missing operands, invalid JSON, and unsupported operations return HTTP 400 with a JSON `message`.

Example unary request:

```bash
curl -X POST http://localhost:8080/api/calculator/sqrt \
  -H 'Content-Type: application/json' \
  -d '{"left": 81}'
```

## Tests and coverage

Backend unit and REST integration tests:

```bash
cd calculator-api
./mvnw clean verify
```

JaCoCo report: `calculator-api/target/site/jacoco/index.html`.

Frontend API-client tests and coverage:

```bash
cd calculator-frontend
npm ci
npm test
npm run test:coverage
npm run lint
npm run build
```

Vitest prints a coverage summary and writes the HTML report to `calculator-frontend/coverage/index.html`.

## Docker Compose

From the repository root:

```bash
docker compose up --build
```

The UI is at `http://localhost:3000`; the API is also available directly at `http://localhost:8080`.

## Design decisions

- Java is used as a backend stack with Spring Boot instead of the suggested Go because I applied for a Java position and felt it was more accurate to deliver it in the stack I am being evaluated.
- React was paired with Vite for faster startups in single-page applications. 
- A single operation-specific POST route keeps validation and error handling consistent across operations.
- `BigDecimal` avoids binary floating-point surprises for decimal arithmetic. Division, square roots, percentages, and powers use `DECIMAL128` precision; powers are bounded to prevent unexpectedly large computations.
- The frontend and API are independently testable. Vite proxies `/api` during development, while Nginx proxies it to the API container in Compose.
