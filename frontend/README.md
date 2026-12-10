# UPI Mesh frontend

The React/Vite dashboard talks to the Spring Boot API through the Vite `/api`
proxy. Start both applications in separate terminals from the workspace root.

## Run locally

Requirements: Node.js/npm and JDK 17 or newer.

Terminal 1 — backend:

```powershell
cd .\backend
.\mvnw.cmd spring-boot:run
```

Terminal 2 — frontend:

```powershell
cd .\frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally
`http://localhost:5173`). The backend API runs at `http://localhost:8080`.
Vite forwards `/api` requests to the backend; the frontend does not require
separate CORS configuration. Sign in or create an account to open the dashboard.

## Demo flow

1. Use **Send Money** to inject an encrypted packet into the simulated mesh.
2. In **Network Monitor**, run a gossip round and flush bridge packets.
3. Check updated balances in **Accounts** and the result in **Transactions**.
4. **Devices & Bridges** displays current simulator state; **Security Monitor**
   displays the backend's public encryption key.

This is a local simulator and demo ledger, not a connection to a bank or live
UPI network. Newly registered accounts start with a zero balance, so payments
are rejected for insufficient funds until the account is funded.
