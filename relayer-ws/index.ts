import { WebSocketServer, WebSocket } from 'ws';
import { createClient } from 'redis';

const wss = new WebSocketServer({ port: 3000 });

// Redis client for pub-sub
const redisClient = createClient();
const redisSubscriber = createClient();

// Store all connected user WebSocket servers
const userServers: WebSocket[] = [];

console.log('Relayer starting...');

// Connect to Redis
async function connectRedis() {
    try {
        await redisClient.connect();
        await redisSubscriber.connect();
        console.log('Connected to Redis');
        
        await redisSubscriber.subscribe('chat', (message: string) => {
            console.log(`Received message from Redis: ${message}`);
            
            userServers.forEach(server => {
                if (server.readyState === WebSocket.OPEN) {
                    server.send(message);
                }
            });
        });
        
        console.log('Subscribed to Redis chat channel');
    } catch (error) {
        console.error('Redis connection error:', error);
    }
}

connectRedis();

wss.on('connection', function connection(ws) {
    console.log('New user server connected');
    ws.on('error', console.error);
    
    userServers.push(ws);

    ws.on('close', () => {
        const index = userServers.indexOf(ws);
        if (index > -1) {
            userServers.splice(index, 1);
            console.log('User server disconnected');
        }
    });

    ws.on('message', function message(data: string) {
        try {
            const parsedData = JSON.parse(data.toString());
            
            redisClient.publish('chat', data.toString());
            
            console.log(`Published message to Redis: ${parsedData.type}`);
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    });
});

console.log('Relayer started on port 3000');

process.on('SIGINT', async () => {
    console.log('Shutting down...');
    await redisClient.quit();
    await redisSubscriber.quit();
    process.exit(0);
});


