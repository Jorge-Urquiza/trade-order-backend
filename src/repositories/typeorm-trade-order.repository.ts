import { IsNull, Repository } from 'typeorm';
import { TradeOrder } from '../models/trade-order.model';
import { ListTradeOrdersParams, PaginatedResult } from '../models/trade-order.model';
import { TradeOrderEntity } from '../entities/trade-order.entity';
import { ITradeOrderRepository } from './trade-order.repository.interface';

export class TypeOrmTradeOrderRepository implements ITradeOrderRepository {
  constructor(private readonly repository: Repository<TradeOrderEntity>) {}

  async create(order: TradeOrder): Promise<TradeOrder> {
    const entity = this.repository.create(order);
    const saved = await this.repository.save(entity);

    return this.toDomain(saved);
  }

  async findById(id: string, includeDeleted = false): Promise<TradeOrder | null> {
    const where = includeDeleted ? { id } : { id, deletedAt: IsNull() };
    const entity = await this.repository.findOne({ where });

    if (!entity) {
      return null;
    }

    return this.toDomain(entity);
  }

  async findAll(params: ListTradeOrdersParams): Promise<PaginatedResult<TradeOrder>> {
    const { page, limit, includeDeleted = false } = params;
    const skip = (page - 1) * limit;
    const where = includeDeleted ? {} : { deletedAt: IsNull() };

    const [entities, total] = await this.repository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip,
      take: limit
    });

    const pages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      data: entities.map((entity) => this.toDomain(entity)),
      meta: {
        total,
        page,
        limit,
        pages
      }
    };
  }

  async update(id: string, updates: Partial<TradeOrder>): Promise<TradeOrder | null> {
    const current = await this.repository.findOne({
      where: {
        id,
        deletedAt: IsNull()
      }
    });

    if (!current) {
      return null;
    }

    const merged = this.repository.merge(current, updates);
    const saved = await this.repository.save(merged);

    return this.toDomain(saved);
  }

  async delete(id: string): Promise<boolean> {
    const current = await this.repository.findOne({
      where: {
        id,
        deletedAt: IsNull()
      }
    });

    if (!current) {
      return false;
    }

    const now = new Date();
    current.deletedAt = now;
    current.updatedAt = now;
    await this.repository.save(current);

    return true;
  }

  private toDomain(entity: TradeOrderEntity): TradeOrder {
    return {
      id: entity.id,
      side: entity.side,
      type: entity.type,
      amount: entity.amount,
      price: entity.price,
      status: entity.status,
      pair: entity.pair,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      deletedAt: entity.deletedAt
    };
  }
}
