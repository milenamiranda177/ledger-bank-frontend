# 🏦 LedgerBank — Frontend Angular 17

> Aplicación web para gestionar billeteras digitales. Permite hacer login, ver el saldo de tus billeteras, consultar el historial de transacciones y realizar débitos, créditos y transferencias entre billeteras.

---

## 📋 Tabla de contenidos

- [🧰 Stack tecnológico](#-stack-tecnológico)
- [📁 Estructura del proyecto](#-estructura-del-proyecto)
- [🚀 Instalación y ejecución](#-instalación-y-ejecución)
- [🌐 API esperada](#-api-esperada)
- [✨ Funcionalidades](#-funcionalidades)

---

## 🧰 Stack tecnológico

| Tecnología | ¿Para qué sirve? |
|------------|-----------------|
| **Angular 17** | Framework principal. Usa Standalone Components y Signals para manejar el estado de la app de forma más simple y eficiente. |
| **@angular/cdk** | Permite el Drag & Drop que se usa en las transferencias entre billeteras. |
| **SCSS** | Estilos con variables personalizadas para mantener colores y diseño consistente en toda la app. |

---

## 📁 Estructura del proyecto

```
src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts            ← protege rutas según si hay sesión activa
│   ├── interceptors/
│   │   └── auth.interceptor.ts      ← agrega el token JWT a cada petición HTTP
│   ├── models/
│   │   ├── auth.model.ts            ← tipos para login y respuesta de autenticación
│   │   └── wallet.model.ts          ← tipos para billeteras y transacciones
│   └── services/
│       ├── auth.service.ts          ← maneja login, logout y sesión del usuario
│       └── wallet.service.ts        ← maneja billeteras, transacciones y transferencias
└── features/
    ├── auth/
    │   └── login.component.ts       ← pantalla de inicio de sesión
    └── dashboard/
        ├── dashboard.component.ts   ← layout principal con sidebar
        ├── wallets/
        │   └── wallets.component.ts ← lista de billeteras e historial
        └── transfers/
            └── transfers.component.ts ← formulario de débito, crédito y transferencia
```

---

## 🚀 Instalación y ejecución

### Opción A — Ejecución local

#### Prerrequisitos

| Herramienta | Versión mínima | Descarga |
|-------------|---------------|---------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| Angular CLI | 17+ | `npm install -g @angular/cli` |

#### Pasos

**1. Clona el repositorio**
```bash
git clone https://github.com/tu-usuario/ledger-bank-frontend.git
cd ledger-bank-frontend
```

**2. Instala las dependencias**
```bash
npm install
```

**3. Ejecuta la aplicación**
```bash
ng serve
```

La app queda disponible en `http://localhost:4200`

> ⚠️ Necesitas tener el backend corriendo en `http://localhost:8080` para que las peticiones funcionen.

---

### Opción B — Solo frontend con Docker

Usa esta opción cuando el backend ya está corriendo por separado (local o en otro Docker).

#### Prerrequisitos

| Herramienta | Descarga |
|-------------|---------|
| Docker Desktop | [docker.com](https://www.docker.com/products/docker-desktop) |

#### Pasos

**1. Clona el repositorio**
```bash
git clone https://github.com/tu-usuario/ledger-bank-frontend.git
cd ledger-bank-frontend
```

**2. Levanta el contenedor**
```bash
docker compose -f docker-compose.standalone.yml up --build
```

La app queda disponible en `http://localhost:4200`

> ✅ Nginx redirige automáticamente las llamadas a `/api/` hacia el backend en `localhost:8080`.

---

### Opción C — Frontend + Backend juntos con Docker

Usa esta opción para levantar todo el sistema completo de una sola vez.

#### Prerrequisitos

| Herramienta | Descarga |
|-------------|---------|
| Docker Desktop | [docker.com](https://www.docker.com/products/docker-desktop) |

#### Pasos

**1. Asegúrate de tener esta estructura de carpetas**
```
Docker App/
├── docker-compose.yml
├── init.sql
├── angular-app/         ← este proyecto
│   ├── Dockerfile
│   ├── nginx.conf
│   └── ...
└── quarkus-app/         ← proyecto backend
    ├── Dockerfile
    └── ...
```

**2. Desde la carpeta raíz `Docker App/` ejecuta**
```bash
docker compose up --build
```

| Servicio | URL |
|---------|-----|
| Frontend | `http://localhost:4200` |
| Backend API | `http://localhost:8080` |

---

### Comandos útiles de Docker

```bash
# Ver logs en tiempo real
docker logs -f ledger-frontend

# Detener el contenedor
docker compose down

# Si hay conflicto de nombre de contenedor
docker rm -f ledger-frontend

# Reconstruir después de cambios
docker compose down && docker compose up --build
```

---

## 🌐 API esperada

El backend debe estar corriendo en `http://localhost:8080`. Estos son los endpoints que consume la app:

### 🔓 POST `/api/auth/login`

**Request:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "mipassword"
}
```

**Response `200`:**
```json
{
  "token": "eyJhbGciOiJSUzI1NiJ9...",
  "user": {
    "id": "1",
    "email": "usuario@ejemplo.com"
  }
}
```

**Response `401`:** credenciales inválidas

---

### 🔐 GET `/api/wallets/{userId}` — requiere Bearer token

**Response `200`:**
```json
[
  {
    "id": 1,
    "walletNumber": "WALLET-001",
    "balance": 5000.00,
    "updatedAt": "2024-06-15T10:30:00Z"
  }
]
```

---

### 🔐 GET `/api/wallets/{walletId}/transactions` — requiere Bearer token

**Response `200`:**
```json
[
  {
    "id": 1,
    "transactionRef": "TRF-001",
    "transactionType": "Credit",
    "amount": 250.00,
    "description": "Depósito inicial",
    "status": "COMPLETED",
    "createdAt": "2024-06-15T10:30:00Z"
  }
]
```

---

### 🔐 POST `/api/wallets/credit` — requiere Bearer token

```json
{ "toWalletId": 1, "amount": 100.00, "description": "Depósito" }
```

### 🔐 POST `/api/wallets/debit` — requiere Bearer token

```json
{ "toWalletId": 1, "amount": 50.00, "description": "Retiro" }
```

### 🔐 POST `/api/wallets/transfer` — requiere Bearer token

```json
{
  "fromWalletId": 1,
  "toWalletId": 2,
  "amount": 100.00,
  "description": "Transferencia"
}
```

---

## ✨ Funcionalidades

### 🔑 Login
- Formulario reactivo con validación de campos
- Manejo de error `401` (credenciales incorrectas) vs error de conexión
- Token guardado en `localStorage` para mantener la sesión
- Guardia de rutas: redirige al dashboard si ya hay sesión, o al login si no hay

### 👛 Billeteras
- Lista de billeteras con saldo actualizado
- Click en una billetera carga su historial de transacciones
- Transacciones en verde para créditos y rojo para débitos
- Al cerrar sesión se limpia toda la data del usuario anterior

### 🔄 Transferencias
- Selector visual de tipo de operación: Débito / Crédito / Transferencia
- En modo Transferencia: Drag & Drop para seleccionar billetera origen y destino
- Mensajes de éxito y error por operación
- Las billeteras se recargan automáticamente después de cada operación