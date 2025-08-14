import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { createClient } from 'redis';

describe('Redis Pub-Sub (Docker)', () => {
    let publisher: ReturnType<typeof createClient>;
    let subscriber: ReturnType<typeof createClient>;
    let receivedMessages: string[] = [];

    beforeAll(async () => {
        publisher = createClient();
        subscriber = createClient();
        
        await publisher.connect();
        await subscriber.connect();
        
        await subscriber.subscribe('chat', (message: string) => {
            receivedMessages.push(message);
        });
    });

    afterAll(async () => {
        await subscriber.unsubscribe('chat');
        await publisher.quit();
        await subscriber.quit();
    });

    it('should connect to Docker Redis successfully', () => {
        expect(publisher.isOpen).toBe(true);
        expect(subscriber.isOpen).toBe(true);
    });

    it('should publish and receive messages through Redis pub-sub', async () => {
        receivedMessages = [];
        
        const testMessage = {
            type: 'chat',
            room: 'general',
            message: 'Hello from Docker Redis!',
            timestamp: new Date().toISOString()
        };
        
        await publisher.publish('chat', JSON.stringify(testMessage));
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        expect(receivedMessages.length).toBeGreaterThan(0);
        expect(receivedMessages[0]).toBe(JSON.stringify(testMessage));
    });

    it('should handle multiple messages', async () => {
        receivedMessages = [];
        
        const messages = [
            { type: 'chat', room: 'room1', message: 'Message 1' },
            { type: 'chat', room: 'room2', message: 'Message 2' },
            { type: 'chat', room: 'room3', message: 'Message 3' }
        ];
        
        for (const msg of messages) {
            await publisher.publish('chat', JSON.stringify(msg));
        }
        
        await new Promise(resolve => setTimeout(resolve, 200));
        
        expect(receivedMessages.length).toBe(3);
        expect(receivedMessages[0]).toBe(JSON.stringify(messages[0]));
        expect(receivedMessages[1]).toBe(JSON.stringify(messages[1]));
        expect(receivedMessages[2]).toBe(JSON.stringify(messages[2]));
    });
});
