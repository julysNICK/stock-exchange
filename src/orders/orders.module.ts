import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { RiskService } from './services/risk.service';
import { SequenceService } from './services/sequence.service';
import { OrderManagerService } from './services/order-manager.service';
import { MatchingEngineService } from './services/matching-enginer.service';
import { MarketDataGateway } from './services/market-data.gateway';
import { OrderBookService } from './services/order-book.service';

@Module({
  controllers: [OrdersController],
  providers: [
    OrdersService,
    RiskService,
    SequenceService,
    OrderManagerService,
    OrderBookService,
    MatchingEngineService,
    MarketDataGateway,
  ],
})
export class OrdersModule {}
