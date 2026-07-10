# Stock Exchange

A NestJS-based stock exchange simulator focused on order intake, risk checks, in-memory order management, matching-engine primitives, and real-time trade notifications over WebSockets.

## Overview

This project models the core backend flow of a simple exchange:

1. Receive a buy or sell order through a REST endpoint.
2. Validate the order payload with NestJS validation pipes.
3. Apply basic risk checks before accepting the order.
4. Create a sequenced in-memory order.
5. Run the order through the matching engine.
6. Publish executed trades through Socket.IO.

The application is intentionally lightweight and uses in-memory services instead of a database or message broker.

## Tech Stack

- Node.js
- TypeScript
- NestJS 11
- Socket.IO
- class-validator and class-transformer
- Jest
- Yarn

## Project Structure

```text
src/
  app.controller.ts
  app.module.ts
  app.service.ts
  main.ts
  orders/
    dto/
      create-order.dto.ts
    domain/
      order-types.ts
    services/
      market-data.gateway.ts
      matching-enginer.service.ts
      order-book.service.ts
      order-manager.service.ts
      risk.service.ts
      sequence.service.ts
    orders.controller.ts
    orders.module.ts
    orders.service.ts
test/
  app.e2e-spec.ts
```

## Getting Started

### Prerequisites

- Node.js 20 or newer is recommended.
- Yarn installed locally.

### Install Dependencies

```bash
yarn install
```

### Run in Development

```bash
yarn start:dev
```

By default, the API listens on:

```text
http://localhost:3000
```

You can override the port with the `PORT` environment variable.

### Build

```bash
yarn build
```

### Run in Production Mode

```bash
yarn build
yarn start:prod
```

## API

### Health Check

```http
GET /
```

Returns:

```text
Hello World!
```

### Create Order

```http
POST /orders
Content-Type: application/json
```

Request body:

```json
{
  "userId": "user-1",
  "symbol": "AAPL",
  "side": "BUY",
  "price": 180.25,
  "quantity": 10
}
```

Allowed `side` values:

- `BUY`
- `SELL`

Validation rules:

- `userId` must be a string.
- `symbol` must be a string.
- `side` must be either `BUY` or `SELL`.
- `price` must be a number greater than or equal to `0.01`.
- `quantity` must be an integer greater than or equal to `1`.

Risk rules:

- Maximum quantity per order: `1000`.
- Buy orders are checked against a fake cash balance of `100000`.

Example response:

```json
{
  "order": {
    "id": "4decbf2f-8157-4ec1-a0b7-f136a104e2f3",
    "sequence": 1,
    "userId": "user-1",
    "symbol": "AAPL",
    "side": "BUY",
    "price": 180.25,
    "quantity": 10,
    "remainingQuantity": 10,
    "status": "OPEN",
    "createdAt": "2026-07-10T12:00:00.000Z"
  },
  "trades": []
}
```

## WebSocket Events

The application exposes a Socket.IO gateway with CORS enabled.

When trades are executed, the gateway emits:

```text
trade.executed
```

Payload:

```json
{
  "id": "2",
  "sequence": 3,
  "symbol": "AAPL",
  "price": 180.25,
  "quantity": 5,
  "buyOrderId": "buy-order-id",
  "sellOrderId": "sell-order-id",
  "createdAt": "2026-07-10T12:00:00.000Z"
}
```

## Order Matching Model

The domain supports:

- `BUY` and `SELL` orders.
- Order statuses: `OPEN`, `PARTIALLY_FILLED`, `FILLED`, and `CANCELED`.
- Price-time priority in the order book:
  - Buy orders are sorted by highest price first, then earliest sequence.
  - Sell orders are sorted by lowest price first, then earliest sequence.
- Partial fills through `remainingQuantity`.
- Trade creation when compatible buy and sell prices cross.

## Current Limitations

- Data is stored in memory and is lost when the process restarts.
- There is no database, authentication, account ledger, portfolio tracking, or settlement flow.
- There are no endpoints for order lookup, cancellation, or order book snapshots.
- Risk failures are currently thrown as standard errors from the risk service.
- The order book service is implemented, but the current public order placement flow does not persist unmatched orders into the book before matching future orders.

## Available Scripts

```bash
# Start once
yarn start

# Start with file watching
yarn start:dev

# Start with debugger enabled
yarn start:debug

# Build the project
yarn build

# Run production build
yarn start:prod

# Format source and test files
yarn format

# Lint and auto-fix
yarn lint

# Run unit tests
yarn test

# Run tests in watch mode
yarn test:watch

# Run coverage
yarn test:cov

# Run end-to-end tests
yarn test:e2e
```

## Testing

Run all unit tests:

```bash
yarn test
```

Run end-to-end tests:

```bash
yarn test:e2e
```

The current tests are mostly starter-level checks and should be expanded around order validation, risk rules, matching behavior, and WebSocket trade publication.

## License

This project is currently marked as `UNLICENSED` in `package.json`.
