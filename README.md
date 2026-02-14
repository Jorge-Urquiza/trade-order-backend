# Trade Order API

## Stack
- Node.js + Express + TypeScript
- `class-validator` + `class-transformer`
- TypeORM + MySQL
- Swagger en `/docs`
- Jest + Supertest


## Instalación
```bash
npm install
```

## Configuración
Copia variables de entorno:
```bash
cp .env.example .env
```

Variables usadas:
- `PORT` (default `3000`)
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `DB_SYNCHRONIZE` (default `true` para desarrollo)
- `DB_LOGGING` (default `false`)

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

Nota: Los tests unitarios/controlador usan un repositorio mock para ejecutarse sin depender de MySQL.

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

## Reglas de negocio implementadas
- `amount > 0` y max 2 decimales
- `price` max 5 decimales
- `side`, `type`, `pair` con enums válidos en create
- `status` no se acepta en `POST /trade-orders`; siempre inicia en `open`
- `status` solo puede cambiarse en `PUT /trade-orders/:id`
- `pair` soportados: `BTCUSD`, `EURUSD`, `ETHUSD`
- Precios de mercado hardcoded:
  - BTCUSD: `100150.4`
  - EURUSD: `1.035`
  - ETHUSD: `3310`
- Validación por tipo:
  - LIMIT buy: `price < market`
  - LIMIT sell: `price > market`
  - STOP buy: `price > market`
  - STOP sell: `price < market`
  - MARKET: `price` opcional; siempre se usa y guarda el precio de mercado actual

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
