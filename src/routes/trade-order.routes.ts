import { Router } from 'express';
import { TradeOrderController } from '../controllers/trade-order.controller';
import { validateBody, validateQuery } from '../middlewares/request-validation.middleware';
import { TradeOrderValidator } from '../validators/trade-order.validator';

export function createTradeOrderRouter(
  controller: TradeOrderController,
  tradeOrderValidator: TradeOrderValidator
): Router {
  const router = Router();

  router.post('/trade-orders', validateBody(tradeOrderValidator.validateCreate.bind(tradeOrderValidator)), controller.create);
  router.get('/trade-orders', validateQuery(tradeOrderValidator.validatePagination.bind(tradeOrderValidator)), controller.list);
  router.get('/trade-orders/:id', controller.getById);
  router.put('/trade-orders/:id', validateBody(tradeOrderValidator.validateUpdate.bind(tradeOrderValidator)), controller.update);
  router.delete('/trade-orders/:id', controller.delete);

  return router;
}
