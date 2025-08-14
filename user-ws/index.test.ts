import { describe , expect, test} from "bun:test"

const BACKEND_URL1 = "ws://localhost:8080"
const BACKEND_URL2 = "ws://localhost:8081"

describe("chat application" , ()=>{
    test("Message sent from user 1 should be received by user 2", async ()=>{
        const ws1 = new WebSocket(BACKEND_URL1)
        const ws2 = new WebSocket(BACKEND_URL2)

        await Promise.all([
            new Promise<void>((resolve) => { ws1.onopen = () => resolve(); }),
            new Promise<void>((resolve) => { ws2.onopen = () => resolve(); })
        ]);

        ws1.send(JSON.stringify({type: 'join-room', room: 'test-room'}))
        ws2.send(JSON.stringify({type: 'join-room', room: 'test-room'}))

        await new Promise<void>((resolve) => {
            ws1.onmessage = ({data}) => {
                const parsedData = JSON.parse(data) ;
                if(parsedData.type === 'chat'){
                    expect(parsedData.room).toBe('test-room') ;
                    expect(parsedData.message).toBe('Hello from user 1') ;
                    resolve()
                }
            }

            ws2.send(JSON.stringify({type: 'chat', room: 'test-room', message: 'Hello from user 1'}))
        })

        ws1.close();
        ws2.close();     
    })

    test("Message sent in room-1 should not be received by user in room-2", async ()=>{
        const ws1 = new WebSocket(BACKEND_URL1);
        const ws2 = new WebSocket(BACKEND_URL2);

        await Promise.all([
            new Promise<void>((resolve) => { ws1.onopen = () => resolve(); }),
            new Promise<void>((resolve) => { ws2.onopen = () => resolve(); })
        ]);

        ws1.send(JSON.stringify({type: 'join-room', room: 'room-1'}))
        ws2.send(JSON.stringify({type: 'join-room', room: 'room-2'}))

        let ws2ReceivedMessage = false;
        
        ws2.onmessage = ({data}) => {
            const parsedData = JSON.parse(data);
            if(parsedData.type === 'chat') {
                ws2ReceivedMessage = true;
            }
        };

        ws1.send(JSON.stringify({type: 'chat', room: 'room-1', message: 'Hello from user 1'}));

        await new Promise(resolve => setTimeout(resolve, 1000));
        expect(ws2ReceivedMessage).toBe(false);

        ws1.close();
        ws2.close();
    })
})
