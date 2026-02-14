import request from 'supertest';
import { createApp } from '../app';
import { buildAppDependencies } from '../config/dependency-container';
import { ListTradeOrdersParams, PaginatedResult, TradeOrder } from '../models/trade-order.model';
import { ITradeOrderRepository } from '../repositories/trade-order.repository.interface';

class MockTradeOrderRepository implements ITradeOrderRepository {
  private readonly orders = new Map<string, TradeOrder>();

  async create(order: TradeOrder): Promise<TradeOrder> {
    this.orders.set(order.id, order);
    return order;
  }

  async findById(id: string, includeDeleted = false): Promise<TradeOrder | null> {
    const order = this.orders.get(id) ?? null;

    if (!order) {
      return null;
    }

    if (!includeDeleted && order.deletedAt) {
      return null;
    }

    return order;
  }

  async findAll(params: ListTradeOrdersParams): Promise<PaginatedResult<TradeOrder>> {
    const { page, limit, includeDeleted = false } = params;
    const items = Array.from(this.orders.values()).filter((order) => includeDeleted || !order.deletedAt);
    const total = items.length;
    const pages = total === 0 ? 0 : Math.ceil(total / limit);
    const offset = (page - 1) * limit;

    return {
      data: items.slice(offset, offset + limit),
      meta: { total, page, limit, pages }
    };
  }

  async update(id: string, updates: Partial<TradeOrder>): Promise<TradeOrder | null> {
    const current = this.orders.get(id);

    if (!current || current.deletedAt) {
      return null;
    }

    const updated = {
      ...current,
      ...updates,
      updatedAt: updates.updatedAt ?? new Date()
    };

    this.orders.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const current = this.orders.get(id);

    if (!current || current.deletedAt) {
      return false;
    }

    const now = new Date();
    this.orders.set(id, {
      ...current,
      deletedAt: now,
      updatedAt: now
    });

    return true;
  }
}

function buildApp() {
  const dependencies = buildAppDependencies({
    tradeOrderRepository: new MockTradeOrderRepository()
  });

  return createApp(dependencies);
}

describe('TradeOrderController', () => {
  it('creates a market order successfully', async () => {
    const app = buildApp();

    const response = await request(app).post('/trade-orders').send({
      side: 'buy',
      type: 'market',
      amount: 1.25,
      pair: 'BTCUSD'
    });

    expect(response.status).toBe(201);
    expect(response.body.data.id).toBeDefined();
    expect(response.body.data.price).toBe(100150.4);
  });

  it('ignores user provided price for market orders', async () => {
    const app = buildApp();

    const response = await request(app).post('/trade-orders').send({
      side: 'buy',
      type: 'market',
      amount: 1.25,
      price: 99999.12345,
      pair: 'BTCUSD'
    });

    expect(response.status).toBe(201);
    expect(response.body.data.price).toBe(100150.4);
  });

  it('returns 400 for invalid price rule', async () => {
    const app = buildApp();

    const response = await request(app).post('/trade-orders').send({
      side: 'buy',
      type: 'limit',
      amount: 1,
      price: 200000,
      pair: 'BTCUSD'
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});

