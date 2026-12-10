# CloudWear — AWS Clothing Inventory Management System

- **Course:** AWS Cloud Computing - Individual Project (Week 14)
- **Author:** Zahira Anindya Putri - 24/543202/TK/60347

CloudWear is a cloud-based clothing inventory management application
that helps users manage clothing products, stock, pricing, and images
using Amazon Web Services (AWS).

Developed as an individual Cloud Computing final project using
the AWS Learner Lab environment.

## Features

- User registration and login with JWT authentication.
- Clothing inventory CRUD operations.
- Product image upload and management.
- Product search, filtering, and pagination.
- Inventory dashboard and stock monitoring.
- Health and readiness checks.
- Persistent database and image storage.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js 24, Express.js |
| Database | Amazon RDS MySQL 8.4 |
| Compute | Amazon EC2 (t2.micro) |
| Storage | Amazon EBS (8 GiB) |
| Authentication | JWT, bcrypt |
| Process Management | systemd |
| Continuous Integration | GitHub Actions |
| API Testing | Postman |

## Cloud Architecture

```mermaid
flowchart TD
    U[User Browser]

    subgraph AWS[AWS Cloud - us-east-1]
        subgraph EC2[Amazon EC2 - t2.micro]
            APP[Node.js + Express + Frontend]
            EBS[Amazon EBS - 8 GiB]
            APP -->|Image Storage| EBS
        end

        RDS[(Amazon RDS MySQL)]
        APP -->|TLS Connection| RDS
    end

    U -->|SSH Port Forwarding| APP

    GIT[GitHub Repository]
    CI[GitHub Actions]
    GIT --> CI
    GIT -. Manual Deployment .-> APP
```

- **Amazon EC2:** Hosts the frontend and backend application.
- **Amazon RDS:** Stores user accounts and inventory data.
- **Amazon EBS:** Stores product images persistently.
- **GitHub Actions:** Performs automated application validation.

Amazon S3 was initially planned for image storage. Due to IAM
restrictions in the AWS Learner Lab environment, the architecture
was revised to use the existing EBS volume.

## Application Preview

![CloudWear Dashboard](docs/evidence/functional/frontend-dashboard.png)

## Project Structure

```text
cloudwear-aws/
├── .github/workflows/   # Automated CI
├── db/                  # Database schema
├── deployment/          # Deployment script
├── docs/evidence/       # Testing screenshots
├── public/              # Frontend
├── src/                 # Backend REST API
├── tests/               # Database and storage tests
├── .env.example
├── package.json
└── README.md
```

## Local Installation

### Prerequisites

- Node.js 24 LTS
- npm and Git
- Access to the AWS infrastructure
- Configured SSH connection and RDS CA certificate

### Setup

```bash
git clone https://github.com/Zahira28/cloudwear-aws.git
cd cloudwear-aws
npm ci
```

Create a `.env` file using `.env.example` as a reference.

Configure the database connection, JWT secret, and upload directory.
For local development, establish an SSH tunnel to Amazon RDS
through the EC2 instance.

Download the RDS CA certificate:

```bash
curl -fsSL https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem -o certs/rds-ca.pem
```

Run the application:

```bash
npm run test:db
npm run test:storage
npm run dev
```

Local application: `http://127.0.0.1:3000`

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Application liveness |
| GET | /ready | Database readiness |
| POST | /api/auth/register | User registration |
| POST | /api/auth/login | User login |
| GET | /api/auth/me | User profile |
| GET | /api/clothes | List products |
| GET | /api/clothes/:id | Product details |
| POST | /api/clothes | Create product |
| PUT | /api/clothes/:id | Update product |
| DELETE | /api/clothes/:id | Delete product |
| POST | /api/clothes/:id/image | Upload or replace image |
| GET | /api/clothes/:id/image | Retrieve image |
| DELETE | /api/clothes/:id/image | Delete image |
| GET | /api/dashboard | Inventory statistics |

Protected endpoints require:

```http
Authorization: Bearer <access_token>
```

Image uploads support JPEG, PNG, and WebP with a maximum size
of 5 MB.

## AWS Deployment

The application was deployed to an existing Amazon EC2 instance
in the us-east-1 region using Node.js 24 and systemd.

Production configuration:

| Configuration | Value |
|---|---|
| Application port | 3000 |
| Application binding | 127.0.0.1 |
| Database | Amazon RDS MySQL |
| Database port | 3306 |
| Database encryption in transit | TLS |
| Image directory | /var/lib/cloudwear/uploads |
| Environment | production |

The application was accessed through encrypted SSH port forwarding
during testing and demonstration.

Deployment command on EC2:

```bash
bash deployment/deploy.sh
```

The script updates the source code, installs dependencies,
tests database and storage connectivity, restarts the application,
and verifies health and readiness.

## Continuous Integration

GitHub Actions automatically performs:

- Dependency installation.
- Backend and frontend syntax validation.
- File storage testing.

Deployment to EC2 is performed manually using the deployment script.
Fully automated continuous deployment is not implemented.

## Security Implementation

- Bcrypt password hashing with cost factor 12.
- JWT authentication with one-hour token expiration.
- User-level inventory and image access isolation.
- Parameterized SQL queries.
- Request validation and rate limiting.
- Restricted database account permissions.
- TLS-encrypted RDS connections.
- Private image storage and file content validation.
- Environment secrets excluded from version control.

## Testing and Evaluation

| Test | Result |
|---|---|
| EC2 application deployment | Passed |
| RDS database connectivity | Passed |
| RDS TLS connection | Passed |
| Inventory CRUD operations | Passed |
| Authentication and authorization | Passed |
| Input validation | Passed |
| Product image upload and retrieval | Passed |
| EBS write, read, and delete | Passed |
| Application health and readiness | HTTP 200 |
| Database failure and recovery | Passed |
| Data and image persistence after service restart | Passed |
| GitHub Actions CI | Passed |
| Deployment script | Passed |

Database TLS cipher: `TLS_AES_256_GCM_SHA384`

Available EBS capacity during production testing: 4.38 GiB.

Testing evidence is available in:

- [Functional Testing](docs/evidence/functional/)
- [Security Testing](docs/evidence/security/)
- [Failure and Recovery Testing](docs/evidence/recovery/)

## Limitations

- Designed for single-instance deployment.
- Image storage depends on the attached EBS volume.
- Automated backups are not implemented.
- Deployment requires manual execution.
- AWS operations are limited by Learner Lab permissions.


## AWS Resource Cleanup

After completing all testing and recording the demonstration,
billable AWS resources must be stopped or cleaned up according
to the assignment and AWS Learner Lab requirements.

Cleanup includes:

- Stopping the CloudWear application service.
- Stopping or removing authorized EC2 and RDS resources.
- Reviewing EBS volumes and other billable resources.
- Removing the unused S3 bucket when authorized.
- Removing sensitive credentials.
- Preserving testing evidence and documentation.

Shared lab resources must not be deleted without authorization.

The deployed application is not intended to remain publicly
accessible after resource cleanup.

## Conclusion

CloudWear demonstrates the integration of cloud computing,
relational databases, persistent block storage, secure REST APIs,
automated integration testing, and repeatable deployment using AWS.