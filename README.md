# Abe Garage Management System

Abe Garage is a garage management backend API built with Node.js, Express.js, and MySQL. It provides tools to manage garage operations, including customers, vehicles, service jobs, inventory, suppliers, employees, orders, invoices, payments, and notifications.

## 1. Technologies

- Node.js
- Express.js
- MySQL
- Express.js REST API
- JWT authentication
- bcryptjs password hashing
- mysql2 database driver
- Postman for API testing

## 2. Project Structure

```text
Abe_Garage_project/
├── backend/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validations/
│   ├── .env.example
│   └── package.json
├── database/
│   └── abe_garage_schema.sql
├── README.md
└── .gitignore
```

## 3. Requirements

Before installation, make sure you have:

- Node.js and npm
- MySQL Server
- MySQL Workbench (recommended)
- Postman (recommended)
- Git (optional)

## 4. Database Setup

1. Start MySQL Server.
2. Open MySQL Workbench.
3. Open `database/abe_garage_schema.sql`.
4. Execute the SQL script.
5. Confirm that `abe_garage_db` and its tables have been created.

The schema file contains database structure, not application test records.

## 5. Backend Installation

Open a terminal in the `backend` directory:

```bash
cd backend
npm install
```

## 6. Environment Configuration

Create a local environment file by copying the example:

```powershell
Copy-Item .env.example .env
```

Configure `backend/.env` with your own database credentials:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=abe_garage_db

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

Replace the example values with your actual credentials.

**Security:** Never commit `.env` or expose database passwords and JWT secrets.

## 7. Create the Initial Administrator

From the `backend` directory, run:

```bash
node scripts/createInitialAdmin.js
```

Follow the prompts to enter the administrator's name, email, and password.

The script stops if an administrator account already exists.

## 8. Start the Backend Server

From the `backend` directory:

```bash
npm run dev
```

The API runs at:

`http://localhost:5000`

## 9. API Health Check

Use this endpoint to verify that the backend and database are connected:

**GET**

`http://localhost:5000/api/health`

A successful response returns the API status and database connection information.

## 10. API Modules

| Module | API Prefix |
|---|---|
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Customers | `/api/customers` |
| Vehicles | `/api/vehicles` |
| Service Jobs | `/api/service-jobs` |
| Service Job Parts | `/api/service-job-parts` |
| Inventory | `/api/inventory` |
| Suppliers | `/api/suppliers` |
| Employees | `/api/employees` |
| Services Catalogue | `/api/services` |
| Orders | `/api/orders` |
| Invoices and Payments | `/api/invoices` |
| Notifications | `/api/notifications` |
| Dashboard | `/api/dashboard/summary` |

## 11. Authentication

Login endpoint:

**POST**

`http://localhost:5000/api/auth/login`

Protected endpoints require a valid JWT token in the request header:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The backend implements role-based access control for administrators, receptionists, and mechanics.

## 12. Main Features

- User authentication and authorization
- Customer management
- Vehicle management
- Service job registration and management
- Service catalogue management
- Inventory and stock movement tracking
- Supplier management
- Service job parts issuing and returning
- Employee management
- Purchase order management
- Invoice generation
- Payment recording and tracking
- Notifications and automatic low-stock alerts
- Dashboard statistics and summaries

## 13. Important Notes

- Use strong passwords for all user accounts.
- Change temporary testing passwords before deployment.
- Keep environment credentials private.
- Configure production database credentials and JWT secrets securely.
- Test API endpoints with Postman before frontend integration.
- The supplied database schema does not contain the project's test records.

## 14. Development

Run the backend in development mode:

```bash
npm run dev
```

The project uses Node.js ES modules and Nodemon for development.
