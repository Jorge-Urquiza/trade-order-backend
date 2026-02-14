import { NextFunction, Request, Response } from 'express';

type ValidatorFn<T> = (payload: unknown) => Promise<T>;

export function validateBody<T>(validator: ValidatorFn<T>) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      req.validatedBody = await validator(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function validateQuery<T>(validator: ValidatorFn<T>) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      req.validatedQuery = await validator(req.query);
      next();
    } catch (error) {
      next(error);
    }
  };
}
