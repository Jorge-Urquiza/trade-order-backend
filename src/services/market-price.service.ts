import { TradingPair } from '../models/trade-order.model';
import { AppError } from '../utils/app-error';

export class MarketPriceService {
  private readonly prices: Record<TradingPair, number> = {
    [TradingPair.BTCUSD]: 100150.4,
    [TradingPair.EURUSD]: 1.035,
    [TradingPair.ETHUSD]: 3310
  };

  getPrice(pair: TradingPair): number {
    const price = this.prices[pair];

    if (price === undefined) {
      throw new AppError(400, 'VALIDATION_ERROR', `Unsupported trading pair: ${pair}`, [
        {
          field: 'pair',
          messages: [`Pair ${pair} is not supported`]
        }
      ]);
    }

    return price;
  }

  getAll(): Record<TradingPair, number> {
    return this.prices;
  }
}

