# Trade Order API

## Stack
- Node.js + Express + TypeScript
- TypeORM + MySQL
- Swagger en `/docs`
- Jest


## Instalación
```bash
npm install
```

## Configuración
Copia variables de entorno:
```bash
cp .env.example .env
```

Asegúrate de tener creada la base de datos:
```sql
CREATE DATABASE trade;
```

## Ejecutar en desarrollo
```bash
npm run dev
```

## Build y ejecución productiva
```bash
npm run build
npm start
```

## Tests
```bash
npm test
```


## Documentación Swagger
- `http://localhost:3000/docs`

## Endpoints
- `POST /trade-orders`
- `GET /trade-orders?page=1&limit=10`
- `GET /trade-orders/:id`
- `PUT /trade-orders/:id`
- `DELETE /trade-orders/:id` (soft delete)

## Ejemplos cURL

Crear orden LIMIT (buy, válida para BTCUSD porque precio < market 100150.4):
```bash
curl -X POST http://localhost:3000/trade-orders \
  -H "Content-Type: application/json" \
  -d '{
    "side": "buy",
    "type": "limit",
    "amount": 0.50,
    "price": 99999.12345,
    "pair": "BTCUSD"
  }'
```

Crear orden MARKET (price opcional; si se envía, se ignora y se guarda el precio de mercado):
```bash
curl -X POST http://localhost:3000/trade-orders \
  -H "Content-Type: application/json" \
  -d '{
    "side": "sell",
    "type": "market",
    "amount": 1.00,
    "pair": "ETHUSD"
  }'
```

Listar con paginación:
```bash
curl "http://localhost:3000/trade-orders?page=1&limit=5"
```

Obtener por id:
```bash
curl "http://localhost:3000/trade-orders/<ORDER_ID>"
```

Actualizar:
```bash
curl -X PUT http://localhost:3000/trade-orders/<ORDER_ID> \
  -H "Content-Type: application/json" \
  -d '{
    "status": "cancelled"
  }'
```

Eliminar (soft delete):
```bash
curl -X DELETE http://localhost:3000/trade-orders/<ORDER_ID>
```


## Formato de error
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "field": "amount",
        "messages": ["amount must be a positive number"]
      }
    ]
  }
}
```
