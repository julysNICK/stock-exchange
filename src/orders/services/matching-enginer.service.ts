import { Injectable } from '@nestjs/common';
import { OrderBookService } from './order-book.service';
import { SequenceService } from './sequence.service';
import { Order, OrderSide, OrderStatus, Trade } from '../domain/order-types';

@Injectable()
export class MatchingEngineService {
  constructor(
    private readonly orderBookService: OrderBookService,
    private readonly sequenceService: SequenceService,
  ) {}

  process(order: Order): Trade[] {
    if (order.side === OrderSide.BUY) {
      return this.processBuy(order);
    }
    return this.processSell(order);
  }

  private processBuy(buyOrder: Order): Trade[] {
    const trades: Trade[] = [];

    while (buyOrder.remainingQuantity > 0) {
      const bestSell = this.orderBookService.getBestSell(buyOrder.symbol);

      if (!bestSell || bestSell.price > buyOrder.price) {
        break; // No matching sell order available
      }

      const canMatch = buyOrder.price >= bestSell.price;

      if (!canMatch) {
        break;
      }

      const trade = this.executeTrade({
        buyOrder,
        sellOrder: bestSell,
        price: bestSell.price,
      });

      trades.push(trade);

      this.orderBookService.removeFilledOrders(buyOrder.symbol);
    }

    if (buyOrder.remainingQuantity > 0) {
      buyOrder.status =
        buyOrder.remainingQuantity === buyOrder.quantity
          ? OrderStatus.OPEN
          : OrderStatus.PARTIALLY_FILLED;
    }

    return trades;
  }

  private processSell(sellOrder: Order): Trade[] {
    const trades: Trade[] = [];

    while (sellOrder.remainingQuantity > 0) {
      const bestBuy = this.orderBookService.getBestBuy(sellOrder.symbol);

      if (!bestBuy || bestBuy.price < sellOrder.price) {
        break; // No matching buy order available
      }

      const canMatch = bestBuy.price >= sellOrder.price;

      if (!canMatch) {
        break;
      }

      const trade = this.executeTrade({
        buyOrder: bestBuy,
        sellOrder,
        price: bestBuy.price,
      });

      trades.push(trade);

      this.orderBookService.removeFilledOrders(sellOrder.symbol);
    }

    if (sellOrder.remainingQuantity > 0) {
      sellOrder.status =
        sellOrder.remainingQuantity === sellOrder.quantity
          ? OrderStatus.OPEN
          : OrderStatus.PARTIALLY_FILLED;
    }

    return trades;
  }

  private executeTrade(input: {
    buyOrder: Order;
    sellOrder: Order;
    price: number;
  }): Trade {
    const { buyOrder, sellOrder, price } = input;

    const quantity = Math.min(
      buyOrder.remainingQuantity,
      sellOrder.remainingQuantity,
    );

    buyOrder.remainingQuantity -= quantity;
    sellOrder.remainingQuantity -= quantity;

    if (buyOrder.remainingQuantity === 0) {
      buyOrder.status = OrderStatus.FILLED;
    } else {
      buyOrder.status = OrderStatus.PARTIALLY_FILLED;
    }

    if (sellOrder.remainingQuantity === 0) {
      sellOrder.status = OrderStatus.FILLED;
    } else {
      sellOrder.status = OrderStatus.PARTIALLY_FILLED;
    }

    const trade: Trade = {
      id: this.sequenceService.getNextSequence().toString(),
      sequence: this.sequenceService.getNextSequence(),
      symbol: buyOrder.symbol,
      price,
      quantity,
      buyOrderId: buyOrder.id,
      sellOrderId: sellOrder.id,
      createdAt: new Date(),
    };
    return trade;
  }
}
