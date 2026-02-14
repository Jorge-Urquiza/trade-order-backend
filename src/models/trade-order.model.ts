export enum OrderSide {
  BUY = 'buy',
  SELL = 'sell'
}

export enum OrderType {
  LIMIT = 'limit',
  MARKET = 'market',
  STOP = 'stop'
}

export enum OrderStatus {
  OPEN = 'open',
  CANCELLED = 'cancelled',
  EXECUTED = 'executed'
}

export enum TradingPair {
  BTCUSD = 'BTCUSD',
  EURUSD = 'EURUSD',
  ETHUSD = 'ETHUSD'
}

export interface TradeOrder {
  id: string;
  side: OrderSide;
  type: OrderType;
  amount: number;
  price: number;
  status: OrderStatus;
  pair: TradingPair;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface ListTradeOrdersParams extends PaginationParams {
  includeDeleted?: boolean;
}

