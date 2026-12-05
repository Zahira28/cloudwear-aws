# CloudWear — AWS Clothing Inventory Management System

CloudWear is a cloud-based clothing inventory management application designed to help clothing stores manage product information, stock availability, pricing, and product images.

## Project Objectives

- Develop a functional REST API for clothing inventory management.
- Deploy the application on Amazon EC2.
- Store structured inventory data in Amazon RDS MySQL.
- Store product images securely in Amazon S3.
- Evaluate application functionality, data persistence, security, and system recovery.

## Planned Features

- Clothing inventory CRUD operations
- Product image upload and management
- User authentication
- Inventory dashboard
- Application health check
- Persistent database and object storage
- Failure and recovery testing

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | MySQL |
| Compute | Amazon EC2 |
| Database Service | Amazon RDS |
| Object Storage | Amazon S3 |
| API Testing | Postman |
| Version Control | GitHub |

## Local Installation

1. Clone this repository.
2. Install dependencies using `npm ci`.
3. Create a `.env` file using `.env.example` as a reference.
4. Run the application using `npm run dev`.

The application runs locally at `http://localhost:3000`.

## Current API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | API information |
| GET | /health | Application health check |

## Architecture

The proposed cloud architecture consists of Amazon EC2, Amazon RDS MySQL, and Amazon S3. The final as-built architecture will be documented after deployment.

## Authentication & Authorization

CloudWear implements JWT-based authentication
and user-scoped inventory management.

### Authentication Endpoints

| Method | Endpoint | Authentication |
|--------|----------|----------------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Bearer Token |
| GET | /api/clothes | Bearer Token |
| POST | /api/clothes | Bearer Token |
| PUT | /api/clothes/:id | Bearer Token |
| DELETE | /api/clothes/:id | Bearer Token |
| GET | /api/dashboard | Bearer Token |

### Security Controls

- Password hashing with bcrypt.
- Bcrypt cost factor of 12.
- JWT authentication using HS256.
- Access token expiration of one hour.
- Login and registration rate limiting.
- Input validation.
- Parameterized SQL queries.
- User-level inventory isolation.
- TLS-encrypted Amazon RDS connections.

### Authorization Header

Protected API endpoints require:

Authorization: Bearer <access_token>

### Data Isolation

Every inventory query is scoped to the
authenticated user's ID.

Users cannot read, modify, or delete
inventory items owned by other users.

## AWS Deployment and Cleanup

Deployment instructions and resource cleanup procedures will be documented after the AWS infrastructure has been implemented.