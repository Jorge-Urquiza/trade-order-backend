import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Trade Order API',
      version: '1.0.0',
      description: 'API for managing trading orders'
    },
    servers: [
      {
        url: 'http://localhost:3000'
      }
    ],
    components: {
      schemas: {
        TradeOrder: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            side: { type: 'string', enum: ['buy', 'sell'] },
            type: { type: 'string', enum: ['limit', 'market', 'stop'] },
            amount: { type: 'number', example: 1.25 },
            price: { type: 'number', example: 100000.12345 },
            status: { type: 'string', enum: ['open', 'cancelled', 'executed'] },
            pair: { type: 'string', enum: ['BTCUSD', 'EURUSD', 'ETHUSD'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
            deletedAt: { type: 'string', format: 'date-time', nullable: true }
          }
        },
        CreateTradeOrderRequest: {
          type: 'object',
          required: ['side', 'type', 'amount', 'pair'],
          properties: {
            side: { type: 'string', enum: ['buy', 'sell'] },
            type: { type: 'string', enum: ['limit', 'market', 'stop'] },
            amount: { type: 'number', example: 1.5 },
            price: { type: 'number', example: 99500.12345 },
            pair: { type: 'string', enum: ['BTCUSD', 'EURUSD', 'ETHUSD'] }
          }
        },
        UpdateTradeOrderRequest: {
          type: 'object',
          properties: {
            side: { type: 'string', enum: ['buy', 'sell'] },
            type: { type: 'string', enum: ['limit', 'market', 'stop'] },
            amount: { type: 'number' },
            price: { type: 'number' },
            status: { type: 'string', enum: ['open', 'cancelled', 'executed'] },
            pair: { type: 'string', enum: ['BTCUSD', 'EURUSD', 'ETHUSD'] }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                details: { type: 'array', items: { type: 'object' }, nullable: true }
              }
            }
          }
        }
      }
    },
    paths: {
      '/trade-orders': {
        post: {
          summary: 'Create trade order',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateTradeOrderRequest' }
              }
            }
          },
          responses: {
            '201': {
              description: 'Created',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      data: { $ref: '#/components/schemas/TradeOrder' }
                    }
                  }
                }
              }
            },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        get: {
          summary: 'List trade orders',
          parameters: [
            {
              in: 'query',
              name: 'page',
              schema: { type: 'integer', minimum: 1 }
            },
            {
              in: 'query',
              name: 'limit',
              schema: { type: 'integer', minimum: 1, maximum: 100 }
            }
          ],
          responses: {
            '200': {
              description: 'Success'
            }
          }
        }
      },
      '/trade-orders/{id}': {
        get: {
          summary: 'Get order by ID',
          parameters: [
            {
              in: 'path',
              required: true,
              name: 'id',
              schema: { type: 'string' }
            }
          ],
          responses: {
            '200': { description: 'Success' },
            '404': {
              description: 'Not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        put: {
          summary: 'Update order by ID',
          parameters: [
            {
              in: 'path',
              required: true,
              name: 'id',
              schema: { type: 'string' }
            }
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateTradeOrderRequest' }
              }
            }
          },
          responses: {
            '200': { description: 'Success' },
            '400': {
              description: 'Validation error',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        },
        delete: {
          summary: 'Soft delete order by ID',
          parameters: [
            {
              in: 'path',
              required: true,
              name: 'id',
              schema: { type: 'string' }
            }
          ],
          responses: {
            '204': { description: 'No content' },
            '404': {
              description: 'Not found',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/ErrorResponse' }
                }
              }
            }
          }
        }
      }
    }
  },
  apis: []
};

export const swaggerSpec = swaggerJSDoc(options);

