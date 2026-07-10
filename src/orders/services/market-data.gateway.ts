import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { Trade } from '../domain/order-types';

@WebSocketGateway({
  cors: true,
})
export class MarketDataGateway {
  @WebSocketServer()
  server?: Server;

  publishTrade(trades: Trade[]): void {
    if (!this.server) {
      throw new Error('WebSocket server is not initialized');
    }

    for (const t of trades) {
      this.server.emit('trade.executed', t);
    }
  }
}
