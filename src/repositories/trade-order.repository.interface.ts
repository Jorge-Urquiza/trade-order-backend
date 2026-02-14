import { ListTradeOrdersParams, PaginatedResult, TradeOrder } from '../models/trade-order.model';

export interface ITradeOrderRepository {
  create(order: TradeOrder): Promise<TradeOrder>;
  findById(id: string, includeDeleted?: boolean): Promise<TradeOrder | null>;
  findAll(params: ListTradeOrdersParams): Promise<PaginatedResult<TradeOrder>>;
  update(id: string, updates: Partial<TradeOrder>): Promise<TradeOrder | null>;
  delete(id: string): Promise<boolean>;
}

