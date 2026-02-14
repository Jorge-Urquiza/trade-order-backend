import { OrderSide, OrderType, TradingPair } from '../models/trade-order.model';
import { TradeOrderValidator } from '../validators/trade-order.validator';

describe('TradeOrderValidator', () => {
  const validator = new TradeOrderValidator();

  it('accepts valid create payload', async () => {
    const payload = {
      side: OrderSide.BUY,
      type: OrderType.LIMIT,
      amount: 2.5,
      price: 90000,
      pair: TradingPair.BTCUSD
    };

    const dto = await validator.validateCreate(payload);

    expect(dto.side).toBe(OrderSide.BUY);
    expect(dto.amount).toBe(2.5);
  });

  it('rejects amount with more than 2 decimals', async () => {
    await expect(
      validator.validateCreate({
        side: OrderSide.BUY,
        type: OrderType.LIMIT,
        amount: 1.234,
        price: 100000,
        pair: TradingPair.BTCUSD
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      code: 'VALIDATION_ERROR'
    });
  });

  it('rejects market price with more than 5 decimals when provided', async () => {
    await expect(
      validator.validateCreate({
        side: OrderSide.BUY,
        type: OrderType.MARKET,
        amount: 1.23,
        price: 100150.123456,
        pair: TradingPair.BTCUSD
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      code: 'VALIDATION_ERROR'
    });
  });

  it('rejects status in create payload', async () => {
    await expect(
      validator.validateCreate({
        side: OrderSide.BUY,
        type: OrderType.LIMIT,
        amount: 1.23,
        price: 100000,
        pair: TradingPair.BTCUSD,
        status: 'cancelled'
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      code: 'VALIDATION_ERROR'
    });
  });

  it('rejects invalid buy limit price rule', () => {
    expect(() =>
      validator.validatePriceRules({
        side: OrderSide.BUY,
        type: OrderType.LIMIT,
        price: 100150.4,
        marketPrice: 100150.4
      })
    ).toThrow('For buy limit orders, price must be lower than market price');
  });

  it('rejects invalid sell stop price rule', () => {
    expect(() =>
      validator.validatePriceRules({
        side: OrderSide.SELL,
        type: OrderType.STOP,
        price: 3500,
        marketPrice: 3310
      })
    ).toThrow('For sell stop orders, price must be lower than market price');
  });

  it('allows market order without price', () => {
    expect(() =>
      validator.validatePriceRules({
        side: OrderSide.SELL,
        type: OrderType.MARKET,
        price: undefined,
        marketPrice: 3310
      })
    ).not.toThrow();
  });
});

