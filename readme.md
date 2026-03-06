# Backend Ledger API

A backend service for managing **accounts, transactions, and ledger entries** using a double-entry accounting system.
This project demonstrates how modern financial systems track balances using immutable ledger records instead of directly updating balances.

---

## 🚀 Features

* User authentication
* Account creation and management
* Transaction processing between accounts
* Double-entry ledger system (Debit / Credit)
* Idempotent transactions to prevent duplicates
* MongoDB transactions for data consistency
* RESTful API design

---

## 🛠 Tech Stack

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* Cookie Parser

---

## 📂 Project Structure

```
backend-ledger/
│
├── node_modules/
│
├── src/
│   │
│   ├── config/
│   │   └── db.config.js
│   │
│   ├── controllers/
│   │   ├── account.controller.js
│   │   ├── auth.controller.js
│   │   └── transaction.controller.js
│   │
│   ├── middleware/
│   │   └── auth.middleware.js
│   │
│   ├── models/
│   │   ├── account.model.js
│   │   ├── blackList.model.js
│   │   ├── ledger.model.js
│   │   ├── transaction.model.js
│   │   └── user.model.js
│   │
│   ├── routes/
│   │   ├── account.routes.js
│   │   ├── auth.routes.js
│   │   └── transaction.routes.js
│   │
│   └── app.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md

---

## ⚙️ Installation

### 1️⃣ Clone the repository

```
git clone https://github.com/your-username/backend-ledger.git
```

### 2️⃣ Navigate to project folder

```
cd backend-ledger
```

### 3️⃣ Install dependencies

```
npm install
```

---

## 🔑 Environment Variables

Create a `.env` file in the root directory.

Example:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

---

## ▶️ Running the Server

Start the development server:

```
npm run dev
```

or

```
node server.js
```

Server will run on:

```
http://localhost:3000
```

---

## 📌 API Endpoints

### Authentication

| Method | Endpoint           | Description       |
| ------ | ------------------ | ----------------- |
| POST   | /api/auth/register | Register new user |
| POST   | /api/auth/login    | Login user        |
| POST   | /api/auth/logout   | logout user       |

---

### Accounts

| Method | Endpoint                         | Description         |
| ------ | -----------------                | ------------------- |
| POST   | /api/accounts                    | Create account      |
| GET    | /api/accounts/balance/:accountId | Get account balance |
| GET    | /api/accounts                    | Get all accounts    |

---

### Transactions

| Method | Endpoint                               | Description        |
| ------ | -----------------                      | ------------------ |
| POST   | /api/transactions                      | Create transaction |
| POST   | /api/transactions/system/initial-funds | get initial-funds  |

---

## 💳 Ledger System

This project follows a **double-entry ledger model**:

Every transaction creates two ledger entries:

* **Debit** from sender account
* **Credit** to receiver account

Balance is derived from ledger entries rather than being stored directly.

---

## 🔒 Idempotency

Transactions require an **idempotency key** to prevent duplicate transfers.
you can get idempotency key from "https://www.uuidgenerator.net/version7"
If the same request is sent multiple times, the system will return the existing transaction instead of creating a new one.

---

## 🧪 Testing

You can test the APIs using:

* Postman


## 👨‍💻 Author

Developed by **Ashutosh Pal**
