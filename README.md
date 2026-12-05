# CloudWear — AWS Clothing Inventory Management System

CloudWear is a cloud-based clothing inventory management application designed to help clothing stores manage product information, stock availability, pricing, and product images.

## Project Objectives

- Develop a functional REST API for clothing inventory management.
- Deploy the application on Amazon EC2.
- Store structured inventory data in Amazon RDS MySQL.
- Store product images using persistent Amazon EBS storage.
- Evaluate application functionality, data persistence, security, and system recovery.

## Features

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
| Block Storage | Amazon EBS |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| File Upload | Multer |
| API Testing | Postman |
| Version Control | GitHub |

## Local Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Zahira28/cloudwear-aws.git
cd cloudwear-aws
```

### 2. Install Dependencies

```bash
npm ci
```

### 3. Configure Environment Variables

Create a `.env` file using `.env.example` as a reference.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Generate a random JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Add the generated secret to the `.env` file.

### 4. Download the Amazon RDS CA Certificate

For Windows PowerShell:

```powershell
New-Item -ItemType Directory -Force certs

curl.exe -fsSL https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem -o certs/rds-ca.pem
```

The certificate is used to verify the identity of the RDS server
and establish a TLS-encrypted database connection.

### 5. Establish an SSH Tunnel

During local development, the application connects to Amazon RDS
through the EC2 instance.

```powershell
ssh -i "$HOME\.ssh\vockey.pem" -N -o ExitOnForwardFailure=yes -L 127.0.0.1:3307:RDS_ENDPOINT:3306 ubuntu@EC2_IP
```

Replace `RDS_ENDPOINT` and `EC2_IP` with the actual infrastructure
values.

Keep the SSH tunnel running while developing the application.

### 6. Verify Database Connectivity

```bash
npm run test:db
```

### 7. Verify File Storage

```bash
npm run test:storage
```

### 8. Start the Application

```bash
npm run dev
```

The application runs locally at:

```text
http://127.0.0.1:3000
```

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