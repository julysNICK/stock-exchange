import { Injectable } from '@nestjs/common';
import { Order, OrderSide } from '../domain/order-types';

type book = {
  buys: Order[];
  sells: Order[];
};
@Injectable()
export class OrderBookService {
  private readonly orderBooks: Map<string, book> = new Map();

  getBook(symbol: string): book {
    const normalizedSymbol = symbol.toUpperCase();

    if (!this.orderBooks.has(normalizedSymbol)) {
      this.orderBooks.set(normalizedSymbol, { buys: [], sells: [] });
    }
    return this.orderBooks.get(normalizedSymbol)!;
  }

  add(order: Order): void {
    const book = this.getBook(order.symbol);
    if (order.side === OrderSide.BUY) {
      book.buys.push(order);
      this.sortBuys(book.buys);
      return;
    }

    book.sells.push(order);
    this.sortSells(book.sells);
  }

  getBestSell(symbol: string): Order | undefined {
    const book = this.getBook(symbol);
    return book.sells[0];
  }

  getBestBuy(symbol: string): Order | undefined {
    const book = this.getBook(symbol);
    return book.buys[0];
  }

  removeFilledOrders(symbol: string): void {
    const book = this.getBook(symbol);
    book.buys = book.buys.filter((order) => order.remainingQuantity > 0);
    book.sells = book.sells.filter((order) => order.remainingQuantity > 0);
  }

  private sortBuys(buys: Order[]): void {
    buys.sort((a, b) => {
      if (b.price !== a.price) {
        return b.price - a.price; // Higher price first
      }
      return a.sequence - b.sequence; // Earlier order first
    });
  }

  private sortSells(sells: Order[]): void {
    sells.sort((a, b) => {
      if (a.price !== b.price) {
        return a.price - b.price; // Lower price first
      }
      return a.sequence - b.sequence; // Earlier order first
    });
  }
}
