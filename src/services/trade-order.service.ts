import { v4 as uuidv4 } from 'uuid';
import {
  OrderStatus,
  OrderType,
  PaginatedResult,
  TradeOrder
} from '../models/trade-order.model';
import { ITradeOrderRepository } from '../repositories/trade-order.repository.interface';
import { AppError } from '../utils/app-error';
import {
  CreateTradeOrderDto,
  TradeOrderPaginationDto,
  TradeOrderValidator,
  UpdateTradeOrderDto
} from '../validators/trade-order.validator';
import { MarketPriceService } from './market-price.service';

export class TradeOrderService {
  constructor(
    private readonly repository: ITradeOrderRepository,
    private readonly marketPriceService: MarketPriceService,
    private readonly validator: TradeOrderValidator
  ) {}

  async create(dto: CreateTradeOrderDto): Promise<TradeOrder> {
    const marketPrice = this.marketPriceService.getPrice(dto.pair);
    const normalizedPrice = dto.type === OrderType.MARKET ? marketPrice : dto.price;

    this.validator.validatePriceRules({
      side: dto.side,
      type: dto.type,
      price: normalizedPrice,
      marketPrice
    });
    const finalPrice = dto.type === OrderType.MARKET ? marketPrice : (dto.price as number);

    const now = new Date();
    const order: TradeOrder = {
      id: uuidv4(),
      side: dto.side,
      type: dto.type,
      amount: dto.amount,
      price: finalPrice,
      status: OrderStatus.OPEN,
      pair: dto.pair,
      createdAt: now,
      updatedAt: now,
      deletedAt: null
    };

    return this.repository.create(order);
  }

  async list(pagination: Required<TradeOrderPaginationDto>): Promise<PaginatedResult<TradeOrder>> {
    return this.repository.findAll({
      page: pagination.page,
      limit: pagination.limit,
      includeDeleted: false
    });
  }

  async getById(id: string): Promise<TradeOrder> {
    const order = await this.repository.findById(id, false);

    if (!order) {
      throw new AppError(404, 'TRADE_ORDER_NOT_FOUND', `Trade order ${id} not found`);
    }

    return order;
  }

  async update(id: string, dto: UpdateTradeOrderDto): Promise<TradeOrder> {
    const existing = await this.repository.findById(id, false);

    if (!existing) {
      throw new AppError(404, 'TRADE_ORDER_NOT_FOUND', `Trade order ${id} not found`);
    }

    const merged = this.mergeWithExisting(existing, dto);
    const marketPrice = this.marketPriceService.getPrice(merged.pair);
    const normalizedPrice = merged.type === OrderType.MARKET ? marketPrice : merged.price;

    this.validator.validatePriceRules({
      side: merged.side,
      type: merged.type,
      price: normalizedPrice,
      marketPrice
    });

    const updates: Partial<TradeOrder> = {
      ...dto,
      updatedAt: new Date()
    };

    if (merged.type === OrderType.MARKET) {
      updates.price = marketPrice;
    }

    const updated = await this.repository.update(id, updates);

    if (!updated) {
      throw new AppError(404, 'TRADE_ORDER_NOT_FOUND', `Trade order ${id} not found`);
    }

    return updated;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);

    if (!deleted) {
      throw new AppError(404, 'TRADE_ORDER_NOT_FOUND', `Trade order ${id} not found`);
    }
  }

  private mergeWithExisting(existing: TradeOrder, dto: UpdateTradeOrderDto): TradeOrder {
    return {
      ...existing,
      ...dto
    };
  }
}
