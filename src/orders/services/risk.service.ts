import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from '../dto/create-order.dto';
import { OrderSide } from '../domain/order-types';

@Injectable()
export class RiskService {
  private readonly maxOrderQuantity: number = 1000;
  private readonly fakeCashBalance: number = 100_000;

  validate(dto: CreateOrderDto): void {
    if (dto.quantity > this.maxOrderQuantity) {
      throw new Error(
        `Order quantity exceeds the maximum limit of ${this.maxOrderQuantity}`,
      );
    }

    if (dto.side === OrderSide.BUY) {
      const totalCost = dto.price * dto.quantity;
      if (totalCost > this.fakeCashBalance) {
        throw new Error(`Insufficient funds to place order`);
      }
    }
  }
}
