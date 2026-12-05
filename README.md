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

## AWS Deployment and Cleanup

Deployment instructions and resource cleanup procedures will be documented after the AWS infrastructure has been implemented.