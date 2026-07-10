import { IsEnum, IsInt, IsNumber, IsString, Min } from 'class-validator';
import { OrderSide } from '../domain/order-types';
import { Type } from 'class-transformer';

export class CreateOrderDto {
  @IsString()
  userId!: string;

  @IsString()
  symbol!: string;

  @IsEnum(OrderSide)
  side!: OrderSide;

  @Type(() => Number)
  @IsNumber()
  @Min(0.01, { message: 'Price must be greater than 0' })
  price!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'Quantity must be greater than 0' })
  quantity!: number;
}
