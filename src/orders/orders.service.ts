import { Injectable } from '@nestjs/common';
import { MatchingEngineService } from './services/matching-enginer.service';
import { OrderManagerService } from './services/order-manager.service';
import { RiskService } from './services/risk.service';
import { MarketDataGateway } from './services/market-data.gateway';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly riskService: RiskService,
    private readonly orderManagerService: OrderManagerService,
    private readonly matchingEngineService: MatchingEngineService,
    private readonly marketDataGatewayService: MarketDataGateway,
  ) {}

  placeOrder(dto: CreateOrderDto) {
    this.riskService.validate(dto);

    const order = this.orderManagerService.createOrder(dto);

    const trades = this.matchingEngineService.process(order);
    this.marketDataGatewayService.publishTrade(trades);

    return {
      order,
      trades,
    };
  }
}
