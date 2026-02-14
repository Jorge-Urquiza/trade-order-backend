import 'reflect-metadata';
import cors from 'cors';
import express, { Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import { AppDependencies } from './config/dependency-container';
import { swaggerSpec } from './config/swagger';
import { errorHandler, notFoundHandler } from './middlewares/error-handler';
import { createTradeOrderRouter } from './routes/trade-order.routes';

export function createApp(dependencies: AppDependencies): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/', createTradeOrderRouter(dependencies.tradeOrderController, dependencies.tradeOrderValidator));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

