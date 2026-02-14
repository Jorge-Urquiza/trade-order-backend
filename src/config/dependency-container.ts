import { TradeOrderController } from '../controllers/trade-order.controller';
import { TradeOrderEntity } from '../entities/trade-order.entity';
import { initializeDatabase } from './database';
import { ITradeOrderRepository } from '../repositories/trade-order.repository.interface';
import { TypeOrmTradeOrderRepository } from '../repositories/typeorm-trade-order.repository';
import { MarketPriceService } from '../services/market-price.service';
import { TradeOrderService } from '../services/trade-order.service';
import { TradeOrderValidator } from '../validators/trade-order.validator';

export interface AppDependencies {
  tradeOrderRepository: ITradeOrderRepository;
  marketPriceService: MarketPriceService;
  tradeOrderValidator: TradeOrderValidator;
  tradeOrderService: TradeOrderService;
  tradeOrderController: TradeOrderController;
}

export interface AppDependenciesInput {
  tradeOrderRepository: ITradeOrderRepository;
  marketPriceService?: MarketPriceService;
  tradeOrderValidator?: TradeOrderValidator;
}

export function buildAppDependencies(input: AppDependenciesInput): AppDependencies {
  const marketPriceService = input.marketPriceService ?? new MarketPriceService();
  const tradeOrderValidator = input.tradeOrderValidator ?? new TradeOrderValidator();
  const tradeOrderService = new TradeOrderService(input.tradeOrderRepository, marketPriceService, tradeOrderValidator);
  const tradeOrderController = new TradeOrderController(tradeOrderService);

  return {
    tradeOrderRepository: input.tradeOrderRepository,
    marketPriceService,
    tradeOrderValidator,
    tradeOrderService,
    tradeOrderController
  };
}

export async function buildDatabaseAppDependencies(): Promise<AppDependencies> {
  const dataSource = await initializeDatabase();
  const tradeOrderRepository = new TypeOrmTradeOrderRepository(dataSource.getRepository(TradeOrderEntity));

  return buildAppDependencies({ tradeOrderRepository });
}
