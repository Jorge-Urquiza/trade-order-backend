import { NextFunction, Request, Response } from 'express';
import { TradeOrderService } from '../services/trade-order.service';
import { AppError } from '../utils/app-error';
import {
  CreateTradeOrderDto,
  TradeOrderPaginationDto,
  UpdateTradeOrderDto
} from '../validators/trade-order.validator';

export class TradeOrderController {
  constructor(private readonly tradeOrderService: TradeOrderService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = this.getValidatedBody<CreateTradeOrderDto>(req);
      const order = await this.tradeOrderService.create(dto);
      res.status(201).json({ data: order });
    } catch (error) {
      next(error);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const pagination = this.getValidatedQuery<Required<TradeOrderPaginationDto>>(req);
      const result = await this.tradeOrderService.list(pagination);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const order = await this.tradeOrderService.getById(this.extractId(req));
      res.status(200).json({ data: order });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dto = this.getValidatedBody<UpdateTradeOrderDto>(req);
      const order = await this.tradeOrderService.update(this.extractId(req), dto);
      res.status(200).json({ data: order });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.tradeOrderService.delete(this.extractId(req));
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private extractId(req: Request): string {
    const { id } = req.params;

    if (typeof id !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'id parameter is required');
    }

    return id;
  }

  private getValidatedBody<T>(req: Request): T {
    if (req.validatedBody === undefined) {
      throw new AppError(500, 'INTERNAL_SERVER_ERROR', 'Validated body not found in request pipeline');
    }

    return req.validatedBody as T;
  }

  private getValidatedQuery<T>(req: Request): T {
    if (req.validatedQuery === undefined) {
      throw new AppError(500, 'INTERNAL_SERVER_ERROR', 'Validated query not found in request pipeline');
    }

    return req.validatedQuery as T;
  }
}

