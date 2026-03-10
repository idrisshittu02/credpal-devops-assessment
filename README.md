# CredPal Gateway Service

A production-ready DevOps pipeline for CredPal's financial transaction gateway service.

![CI/CD Pipeline](https://github.com/YOUR_USERNAME/credpal-devops-assessment/actions/workflows/ci-cd.yml/badge.svg)

## 🏗️ Architecture Overview
```
                                    ┌─────────────────┐
                                    │   CloudFlare    │
                                    │   (DNS/CDN)     │
                                    └────────┬────────┘
                                             │
                                    ┌────────▼────────┐
                                    │  AWS ACM (SSL)  │
                                    └────────┬────────┘
                                             │
                    ┌────────────────────────▼────────────────────────┐
                    │              Application Load Balancer          │
                    │                   (HTTPS:443)                   │
                    └────────────────────────┬────────────────────────┘
                                             │
                    ┌────────────────────────▼────────────────────────┐
                    │                  ECS Fargate                    │
                    │  ┌─────────────┐  ┌─────────────┐              │
                    │  │  Task 1     │  │  Task 2     │   (Rolling)  │
                    │  │  Container  │  │  Container  │              │
                    │  └─────────────┘  └─────────────┘              │
                    └────────────────────────┬────────────────────────┘
                                             │
                    ┌────────────────────────▼────────────────────────┐
                    │    ┌──────────────┐    ┌──────────────┐        │
                    │    │  PostgreSQL  │    │    Redis     │        │
                    │    │    (RDS)     │    │ (ElastiCache)│        │
                    │    └──────────────┘    └──────────────┘        │
                    └─────────────────────────────────────────────────┘
```

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [API Endpoints](#-api-endpoints)
- [Local Development](#-local-development)
- [Deployment](#-deployment)
- [Infrastructure](#-infrastructure)
- [Security](#-security)
- [Key Decisions](#-key-decisions)

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+
- AWS CLI (for deployment)
- Terraform 1.0+ (for infrastructure)

### Run Locally with Docker
```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/credpal-devops-assessment.git
cd credpal-devops-assessment

# Copy environment file
cp .env.example .env

# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f credpal-gateway
```

### Access the Application

| Endpoint | URL |
|----------|-----|
| Health Check | http://localhost:3000/health |
| Service Status | http://localhost:3000/status |
| Process Transaction | POST http://localhost:3000/process |

## 📡 API Endpoints

### GET /health
Returns service health status including database and cache connectivity.
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "service": "credpal-gateway",
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "checks": {
    "database": "healthy",
    "cache": "healthy"
  }
}
```

### GET /status
Returns service status and system information.
```bash
curl http://localhost:3000/status
```

### POST /process
Process a financial transaction.
```bash
curl -X POST http://localhost:3000/process \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50000,
    "currency": "NGN",
    "type": "credit",
    "description": "Salary deposit"
  }'
```

## 💻 Local Development

### Without Docker
```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env

# Run in development mode
npm run dev

# Run tests
npm test
```

### With Docker Compose
```bash
# Build and start
docker-compose up --build

# Stop services
docker-compose down

# Remove volumes (clean slate)
docker-compose down -v
```

## 🚢 Deployment

### CI/CD Pipeline

The GitHub Actions pipeline automatically:

1. **Test** - Runs unit tests and linting
2. **Security Scan** - Runs npm audit and Trivy
3. **Build** - Creates Docker images
4. **Push** - Pushes to GitHub Container Registry
5. **Deploy Staging** - Automatic deployment
6. **Deploy Production** - Manual approval required

### Manual Deployment
```bash
# Initialize Terraform
cd terraform
terraform init

# Plan changes
terraform plan -var-file="production.tfvars"

# Apply with approval
terraform apply -var-file="production.tfvars"
```

### Required GitHub Secrets

| Secret | Description |
|--------|-------------|
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `AWS_REGION` | AWS region (e.g., us-east-1) |

## 🏭 Infrastructure

### Components

| Component | Service | Purpose |
|-----------|---------|---------|
| Networking | VPC | Isolated network with public/private subnets |
| Compute | ECS Fargate | Serverless container orchestration |
| Load Balancing | ALB | Traffic distribution with health checks |
| SSL/TLS | ACM | Managed SSL certificates |
| Database | RDS PostgreSQL | Transaction storage |
| Caching | ElastiCache Redis | Session and transaction caching |
| Secrets | Secrets Manager | Secure credential storage |
| Monitoring | CloudWatch | Logs and metrics |

### Zero-Downtime Deployment

Rolling deployment is achieved through:

- ECS service with `deployment_minimum_healthy_percent: 100`
- `deployment_maximum_percent: 200` allows new tasks before draining old
- Health check grace period prevents premature termination
- Automatic rollback on deployment failures

## 🔒 Security

### Implemented Measures

1. **Container Security**
   - Multi-stage Docker builds
   - Non-root user (UID 1001)
   - No secrets in images
   - Alpine-based minimal images

2. **Network Security**
   - Private subnets for ECS tasks
   - Security groups with minimal permissions
   - HTTPS enforcement via ALB redirect

3. **Secrets Management**
   - AWS Secrets Manager for credentials
   - GitHub Secrets for CI/CD
   - No secrets in code or environment files

4. **Application Security**
   - Helmet.js for HTTP headers
   - CORS configuration
   - Request logging with tracing

## 🎯 Key Decisions

### Why ECS Fargate over EC2?

- **Serverless**: No server management
- **Scaling**: Automatic scaling based on demand
- **Cost**: Pay only for running containers
- **Security**: Reduced attack surface

### Why Rolling Deployment over Blue-Green?

- **Simplicity**: Easier to implement and manage
- **Cost**: No duplicate infrastructure during deployment
- **Speed**: Faster deployments for small changes
- **Rollback**: Automatic rollback with circuit breaker

### Why GitHub Container Registry?

- **Integration**: Native GitHub Actions support
- **Free tier**: Generous free tier for public repos
- **Security**: Automatic vulnerability scanning

### Why PostgreSQL + Redis?

- **PostgreSQL**: ACID compliance for financial data
- **Redis**: Low-latency caching for performance
- **Separation**: Different storage patterns for different needs

## 📊 Monitoring & Logging

### Health Checks

- **ALB**: /health endpoint every 30 seconds
- **ECS**: Container health check via curl
- **Application**: Database and Redis connectivity

### Logging

All logs are JSON-formatted with:
- Request ID for tracing
- Timestamp
- HTTP method and path
- Response status and duration
- Client IP and user agent

### Metrics

CloudWatch metrics include:
- CPU and memory utilization
- Request count and latency
- Error rates
- Target health

## 📝 License

MIT License - see LICENSE file for details.

---

**Built by Idris ❤️ for CredPal**
