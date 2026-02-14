import { Column, Entity, PrimaryColumn } from 'typeorm';
import { OrderSide, OrderStatus, OrderType, TradingPair } from '../models/trade-order.model';

const decimalTransformer = {
  to: (value: number): number => value,
  from: (value: string): number => Number(value)
};

@Entity({ name: 'trade_orders' })
export class TradeOrderEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id!: string;

  @Column({ type: 'enum', enum: OrderSide })
  side!: OrderSide;

  @Column({ type: 'enum', enum: OrderType })
  type!: OrderType;

  @Column({ type: 'decimal', precision: 18, scale: 2, transformer: decimalTransformer })
  amount!: number;

  @Column({ type: 'decimal', precision: 18, scale: 5, transformer: decimalTransformer })
  price!: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.OPEN })
  status!: OrderStatus;

  @Column({ type: 'enum', enum: TradingPair })
  pair!: TradingPair;

  @Column({ type: 'datetime' })
  createdAt!: Date;

  @Column({ type: 'datetime' })
  updatedAt!: Date;

  @Column({ type: 'datetime', nullable: true })
  deletedAt!: Date | null;
}
