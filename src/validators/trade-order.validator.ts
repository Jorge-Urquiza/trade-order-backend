import { plainToInstance, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  Max,
  Min,
  ValidationError,
  validate
} from 'class-validator';
import { AppError } from '../utils/app-error';
import { OrderSide, OrderStatus, OrderType, TradingPair } from '../models/trade-order.model';

export class CreateTradeOrderDto {
  @IsEnum(OrderSide)
  side!: OrderSide;

  @IsEnum(OrderType)
  type!: OrderType;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount!: number;

  @Type(() => Number)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 5 })
  price?: number;

  @IsEnum(TradingPair)
  pair!: TradingPair;
}

export class UpdateTradeOrderDto {
  @IsOptional()
  @IsEnum(OrderSide)
  side?: OrderSide;

  @IsOptional()
  @IsEnum(OrderType)
  type?: OrderType;

  @Type(() => Number)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount?: number;

  @Type(() => Number)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 5 })
  price?: number;

  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @IsOptional()
  @IsEnum(TradingPair)
  pair?: TradingPair;
}

export class TradeOrderPaginationDto {
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export interface PriceValidationInput {
  side: OrderSide;
  type: OrderType;
  price?: number | null;
  marketPrice: number;
}

interface ValidationIssue {
  field: string;
  messages: string[];
}

export class TradeOrderValidator {
  async validateCreate(payload: unknown): Promise<CreateTradeOrderDto> {
    return this.validateDto(CreateTradeOrderDto, payload);
  }

  async validateUpdate(payload: unknown): Promise<UpdateTradeOrderDto> {
    return this.validateDto(UpdateTradeOrderDto, payload);
  }

  async validatePagination(payload: unknown): Promise<Required<TradeOrderPaginationDto>> {
    const dto = await this.validateDto(TradeOrderPaginationDto, payload);

    return {
      page: dto.page ?? 1,
      limit: dto.limit ?? 10
    };
  }

  validatePriceRules(input: PriceValidationInput): void {
    const { side, type, price, marketPrice } = input;

    if (type === OrderType.MARKET) {
      return;
    }

    if (price === undefined || price === null) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Price is required for limit and stop orders', [
        {
          field: 'price',
          messages: ['Price is required for type limit/stop']
        }
      ]);
    }

    if (type === OrderType.LIMIT && side === OrderSide.BUY && !(price < marketPrice)) {
      throw this.priceRuleError('For buy limit orders, price must be lower than market price');
    }

    if (type === OrderType.LIMIT && side === OrderSide.SELL && !(price > marketPrice)) {
      throw this.priceRuleError('For sell limit orders, price must be higher than market price');
    }

    if (type === OrderType.STOP && side === OrderSide.BUY && !(price > marketPrice)) {
      throw this.priceRuleError('For buy stop orders, price must be higher than market price');
    }

    if (type === OrderType.STOP && side === OrderSide.SELL && !(price < marketPrice)) {
      throw this.priceRuleError('For sell stop orders, price must be lower than market price');
    }
  }

  private priceRuleError(message: string): AppError {
    return new AppError(400, 'VALIDATION_ERROR', message, [
      {
        field: 'price',
        messages: [message]
      }
    ]);
  }

  private async validateDto<T extends object>(cls: new () => T, payload: unknown): Promise<T> {
    const instance = plainToInstance(cls, payload);
    const errors = await validate(instance, {
      whitelist: true,
      forbidNonWhitelisted: true
    });

    if (errors.length > 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Request validation failed', this.formatValidationErrors(errors));
    }

    return instance;
  }

  private formatValidationErrors(errors: ValidationError[]): ValidationIssue[] {
    return errors.map((error) => ({
      field: error.property,
      messages: error.constraints ? Object.values(error.constraints) : ['Invalid value']
    }));
  }
}
