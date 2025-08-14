import { WebSocketServer, WebSocket as WebSocketWsType } from 'ws';

const wss = new WebSocketServer({ port: 8080 });

interface Room {
    sockets: WebSocketWsType[];
}

const rooms: Record<string, Room> = {};

const RELAYER_URL = "ws://localhost:3000";
let relayerSocket: WebSocket;

function connectToRelayer() {
    relayerSocket = new WebSocket(RELAYER_URL);
    
    relayerSocket.onopen = () => {
        console.log('Connected to Redis-based relayer');
    };
    
    relayerSocket.onclose = () => {
        console.log('Disconnected from relayer, attempting to reconnect...');
        setTimeout(connectToRelayer, 5000);
    };
    
    relayerSocket.onerror = (error) => {
        console.error('Relayer connection error:', error);
    };
    
    relayerSocket.onmessage = ({ data }) => {
        try {
            const parsedData = JSON.parse(data.toString());
            if (parsedData.type === 'chat') {
                const room = parsedData.room;
                if (rooms[room]) {
                    rooms[room].sockets.forEach(socket => {
                        if (socket.readyState === WebSocketWsType.OPEN) {
                            socket.send(data.toString());
                        }
                    });
                }
            }
        } catch (error) {
            console.error('Error parsing relayer message:', error);
        }
    };
}

connectToRelayer();

wss.on('connection', function connection(ws) {
    console.log('New user connected');
    
    ws.on('error', console.error);
    
    ws.on('close', () => {
        Object.keys(rooms).forEach(roomName => {
            const room = rooms[roomName];
            const index = room.sockets.indexOf(ws);
            if (index > -1) {
                room.sockets.splice(index, 1);
                console.log(`User left room: ${roomName}`);
                
                if (room.sockets.length === 0) {
                    delete rooms[roomName];
                    console.log(`Room ${roomName} deleted (empty)`);
                }
            }
        });
    });

    ws.on('message', function message(data: string) {
        try {
            const parsedData = JSON.parse(data.toString());
            
            if (parsedData.type === 'join-room') {
                const room = parsedData.room;
                if (!rooms[room]) {
                    rooms[room] = { sockets: [] };
                }
                rooms[room].sockets.push(ws);
            }

            if (parsedData.type === 'chat') {
                if (relayerSocket && relayerSocket.readyState === WebSocket.OPEN) {
                    relayerSocket.send(data.toString());
                }
            }
        } catch (error) {
            console.error('Error parsing user message:', error);
        }
    });
});

console.log('User WebSocket server started on port 8080');