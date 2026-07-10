import { Injectable } from '@nestjs/common';
import { Order, OrderStatus } from '../domain/order-types';
import { SequenceService } from './sequence.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class OrderManagerService {
  private readonly orders = new Map<string, Order>();

  constructor(private readonly sequenceService: SequenceService) {}

  createOrder(dto: CreateOrderDto): Order {
    const order: Order = {
      id: randomUUID(),
      sequence: this.sequenceService.getNextSequence(),
      userId: dto.userId,
      symbol: dto.symbol,
      side: dto.side,
      price: dto.price,
      quantity: dto.quantity,
      remainingQuantity: dto.quantity,
      status: OrderStatus.OPEN,
      createdAt: new Date(),
    };
    this.orders.set(order.id, order);
    return order;
  }

  findById(orderId: string): Order | undefined {
    return this.orders.get(orderId);
  }
}
