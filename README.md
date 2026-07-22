# Northwind Payments API

Core payment processing service for Northwind Payments.

## Run

```
npm install
npm start
```

The service listens on `PORT` (default 3000).

## Endpoints

- `POST /auth/login` customer login
- `POST /auth/reset` password reset
- `GET  /search` customer search
- `POST /payments/receipt` generate a receipt PDF
- `GET  /payments/settlement` mirror a partner settlement report
- `GET  /files/statement` download a statement
- `GET  /admin/welcome` partner greeting widget
- `POST /admin/formula` evaluate a report formula
- `GET  /admin/continue` continue to a partner destination
