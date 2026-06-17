<<<<<<< HEAD
# ledger-bank-frontend
=======
# LedgerBank — Angular 17 Wallet Management App

## Stack
- **Angular 17** con Standalone Components y Signals
- **@angular/cdk** para Drag & Drop
- **SCSS** con CSS custom properties

## Estructura del proyecto

```
src/app/
├── core/
│   ├── guards/        auth.guard.ts
│   ├── interceptors/  auth.interceptor.ts (añade Bearer token a cada request)
│   ├── models/        auth.model.ts, wallet.model.ts
│   └── services/      auth.service.ts, wallet.service.ts
└── features/
    ├── auth/          login.component.ts
    └── dashboard/
        ├── dashboard.component.ts   (layout con sidebar)
        ├── wallets/   wallets.component.ts
        └── transfers/ transfers.component.ts
```

## API esperada (localhost:3000)

### POST /api/auth/login
Request: `{ "username": "string", "password": "string" }`
Response (200): `{ "token": "...", "user": { "id": "1", "name": "Juan", "email": "juan@mail.com" } }`
Response (401): credenciales inválidas

### GET /api/wallets  (requiere Bearer token)
Response: array de wallets
```json
[
  {
    "id": "1",
    "name": "Cuenta Principal",
    "balance": 5000.00,
    "currency": "USD",
    "lastTransactionDate": "2024-06-15T10:30:00Z",
    "lastTransactionType": "Credit"
  }
]
```

### GET /api/wallets/:id/transactions  (requiere Bearer token)
Response: array de transacciones
```json
[
  {
    "id": "tx1",
    "walletId": "1",
    "amount": 250.00,
    "date": "2024-06-15T10:30:00Z",
    "type": "Credit",
    "description": "Depósito inicial"
  }
]
```

### POST /api/transfers  (requiere Bearer token)
Request:
```json
{
  "fromWalletId": "1",   // solo en Transfer
  "toWalletId": "2",
  "amount": 100.00,
  "type": "Transfer",    // "Debit" | "Credit" | "Transfer"
  "description": "Pago de servicios"
}
```

## Instalación y ejecución

```bash
npm install
ng serve
# App: http://localhost:4200
```

## Funcionalidades

### Login
- Formulario reactivo con validación
- Manejo de errores 401 (credenciales) vs conexión
- Token guardado en localStorage
- Guardia de rutas bidireccional (auth/guest)

### Billeteras
- Lista de billeteras con badge Debit/Credit (íconos con colores)
- Click en billetera → carga historial de transacciones
- Transacciones: verde (Credit) / rojo (Debit) con border-left de color

### Transferencias
- Selector visual de tipo: Débito / Crédito / Transferencia
- Para Transfer: Drag & Drop entre zona origen y zona destino
- Mensajes de éxito/error
- Recarga automática de billeteras tras operación exitosa
>>>>>>> master
