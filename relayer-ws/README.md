# Redis Pub-Sub Relayer

A simple WebSocket relayer that uses Redis pub-sub for message distribution between multiple user WebSocket servers.

## Features

- **Redis Pub-Sub**: Uses Redis channels for reliable message distribution
- **WebSocket Bridge**: Connects user WebSocket servers to Redis pub-sub
- **Auto-reconnection**: Handles connection failures gracefully
- **Scalable**: Multiple user servers can connect to the same relayer
- **TypeScript**: Full TypeScript support with proper typing
- **Testing**: Comprehensive test suite using Bun's test runner

## Setup

### Prerequisites

1. **Redis Server**: Make sure Redis is running on your system
2. **Bun**: For running the TypeScript code and tests

### Installation

```bash
# Install dependencies
bun install
```

### Running

```bash
# Start the relayer
bun start

# Start in development mode (with file watching)
bun run dev
```

### Testing

```bash
# Run all tests
bun test

# Run tests in watch mode
bun run test:watch

# Run specific test file
bun test test-redis.test.ts
bun test test-integration.test.ts
```

## Test Files

- **`test-redis.test.ts`**: Tests Redis pub-sub functionality
- **`test-integration.test.ts`**: Tests full WebSocket + Redis integration flow

## How It Works

1. **User WebSocket Server** connects to the relayer
2. **User sends chat message** → Server publishes to relayer
3. **Relayer receives message** → Publishes to Redis 'chat' channel
4. **Redis broadcasts** → All subscribed relayer instances receive the message
5. **Relayer forwards** → Message sent to all connected user servers
6. **User servers deliver** → Message sent to users in the appropriate room

## Architecture

```
User A → User Server 1 → Relayer → Redis → Relayer → User Server 2 → User B
```

## Redis Channel

- **Channel**: `chat`
- **Message Format**: JSON with `type` and `room` fields
- **Example**: `{"type": "chat", "room": "general", "message": "Hello!"}`

## Benefits

- **Reliability**: Redis handles message persistence and delivery
- **Scalability**: Multiple relayers can run for high availability
- **Simplicity**: No complex topic management, just room-based routing
- **Performance**: Redis is fast and handles high message volumes
- **Testing**: Full test coverage with Bun's fast test runner
