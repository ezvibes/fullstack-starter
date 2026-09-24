# Swish ITSM - Infrastructure, Reliability & Maintainability Specification

This specification details our approach to building a **Reliable, Maintainable, and Enterprise-Grade AI Agentic System** built on top of modular agent definitions, reusable skill assets, and Infrastructure as Code (IaC) via **Terraform**.

---

## 1. Modular Agents & Skill Assets Architecture

To ensure the codebase is maintainable and doesn't devolve into a massive, monolithic prompt string, Swish enforces strict separation of concerns among specialized agent rosters and reusable tool skills:

```
+---------------------------------------------------------------------------------+
|                                NestJS API Gateway                               |
+----------------------------------------+----------------------------------------+
                                         |
                                         v
+----------------------------------------+----------------------------------------+
|                                LangGraph / State Manager                        |
+---------------------------------------------------------------------------------+
|   REUSABLE SKILLS (Tool Modules)                                                |
|    * VectorRAGSkill (Dense Search)    * KeywordFTS2Skill (Exact Match)          |
|    * WebSearchSkill (Simulated Web)   * SafeTerminalSandboxSkill (Executions)   |
+---------------------------------------------------------------------------------+
                                         |
                                         v (Assembles Specialist Agents)
+----------------------------------------+----------------------------------------+
|   MODULAR AGENT DEFINITIONS (Configured Roles)                                  |
|    * PointGuardAgent (Triage/Router)  * DevOpsForwardAgent (Remediations)       |
|    * NetOpsCenterAgent (Connectivity) * RefereeAgent (Compliance/CyberSec)       |
+---------------------------------------------------------------------------------+
```

### A. Maintainable Agent Configuration Model
Each agent is configured as a standalone class containing its system prompt, model constraints, and state variables. Agents do not execute tools directly; they import modular, decoupled **Skills**.
*   **The Code Structure**:
    ```
    apps/api/src/swish/agents/
      ├── point-guard.agent.ts
      ├── dev-ops.agent.ts
      ├── net-ops.agent.ts
      └── referee.agent.ts
    ```

### B. Reusable Skill Assets (Tool Modules)
A **Skill** is a strictly typed tool module that can be injected into any agent. 
*   **Decoupled & Testable**: The `VectorRAGSkill` is written once. It can be handed to the `PointGuardAgent` for rapid routing, or the `DevOpsForwardAgent` for writing custom configurations. This makes skills isolated, highly testable (via unit tests), and reusable.
*   **The Code Structure**:
    ```
    apps/api/src/swish/skills/
      ├── vector-rag.skill.ts
      ├── keyword-fts.skill.ts
      ├── simulated-web.skill.ts
      └── terminal-sandbox.skill.ts
    ```

---

## 2. Infrastructure as Code (IaC) via Terraform

To guarantee **100% reliable, repeatable, and maintainable deployments** across development, staging, and production environments, Swish fully defines its physical and serverless resources in **Terraform**. 

Using Terraform ensures that spinning up a new regional replica, establishing secure container environments, and configuring PostgreSQL + `pgvector` requires a single command (`terraform apply`), eliminating human configuration errors.

### The Swish Terraform Architecture

```
                          +------------------------+
                          |  terraform.tfvars      |
                          |  (Region, Model Sizes) |
                          +-----------+------------+
                                      |
                                      v
                          +------------------------+
                          |   Terraform Core Engine|
                          +-----------+------------+
                                      |
       +------------------------------+------------------------------+
       |                              |                              |
       v                              v                              v
+--------------+              +---------------+              +---------------+
| AWS ECS Fargate|            | Amazon RDS    |              | AWS ECS Fargate|
|  (NestJS API)  |            | (PostgreSQL)  |              | (Vue 3 Client) |
+------+-------+              +-------+-------+              +-------+-------+
       |                              |                              |
       |  Loads                       |  Enables                     |  Serves
       v                              v                              v
+--------------+              +---------------+              +---------------+
| Xenova ONNX  |              | pgvector      |              | CloudFront    |
| In-Memory    |              | Extension     |              | CDN Cached    |
+--------------+              +---------------+              +---------------+
```

---

## 3. Physical Terraform Module Blueprint

Below is our production-ready infrastructure blueprint mapping out the VPC networks, container layers, and database extension triggers.

```hcl
# ==============================================================================
# SWISH ITSM - TERRAFORM INFRASTRUCTURE SPECIFICATION (AWS DEPLOYMENT)
# ==============================================================================

terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  backend "s3" {
    bucket         = "swish-itsm-tfstate-prod"
    key            = "state/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "swish-tfstate-lock"
  }
}

provider "aws" {
  region = var.aws_region
}

# 1. NETWORKING (VPC & Secure Subnets)
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.0.0"

  name = "swish-${var.environment}-vpc"
  cidr = "10.0.0.0/16"

  azs             = ["${var.aws_region}a", "${var.aws_region}b"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = true

  tags = {
    Environment = var.environment
    Project     = "Swish"
  }
}

# 2. DATABASE LAYER (PostgreSQL + pgvector Enabled RDS instance)
resource "aws_db_instance" "postgres_vector" {
  identifier           = "swish-${var.environment}-db"
  allocated_storage    = 50
  max_allocated_storage= 200
  engine               = "postgres"
  engine_version       = "16.1" # Standard PostgreSQL engine supporting pgvector
  instance_class       = "db.r6g.large"
  db_name              = "swish_itsm"
  username             = var.db_username
  password             = var.db_password
  parameter_group_name = aws_db_parameter_group.pg_vector_opts.name
  skip_final_snapshot  = var.environment == "dev" ? true : false

  vpc_security_group_ids = [aws_security_group.db_sg.id]
  db_subnet_group_name   = aws_db_subnet_group.db_subnet_grp.name

  tags = {
    Environment = var.environment
    Project     = "Swish"
  }
}

# Configure pgvector memory options inside custom RDS Parameter Group
resource "aws_db_parameter_group" "pg_vector_opts" {
  name   = "swish-${var.environment}-pg16-vector-params"
  family = "postgres16"

  parameter {
    name  = "shared_preload_libraries"
    value = "pgvector" # Automatically loads vector schemas on database boot
  }

  parameter {
    name  = "statement_timeout"
    value = "5000" # Fast fail safety limits to protect agent loops
  }
}

# 3. CONTAINER RUNTIME (AWS ECS Fargate for Serverless API scale)
resource "aws_ecs_cluster" "swish_cluster" {
  name = "swish-${var.environment}-cluster"
}

resource "aws_ecs_task_definition" "api_task" {
  family                   = "swish-api"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "1024" # 1 vCPU
  memory                   = "4096" # 4GB RAM to support in-memory local ONNX model execution

  container_definitions = jsonencode([
    {
      name      = "swish-api"
      image     = "${aws_ecr_repository.api_repo.repository_url}:latest"
      essential = true
      portMappings = [
        {
          containerPort = 3001
          hostPort      = 3001
        }
      ]
      environment = [
        { name = "NODE_ENV", value = "production" },
        { name = "ANTHROPIC_API_KEY", value = var.anthropic_api_key },
        { name = "DATABASE_URL", value = "postgresql://${var.db_username}:${var.db_password}@${aws_db_instance.postgres_vector.endpoint}/swish_itsm" }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = "/ecs/swish-api"
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "api"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "api_service" {
  name            = "swish-api-service"
  cluster         = aws_ecs_cluster.swish_cluster.id
  task_definition = aws_ecs_task_definition.api_task.arn
  desired_count   = 2
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = module.vpc.private_subnets
    security_groups  = [aws_security_group.api_sg.id]
    assign_public_ip = false
  }
}
```
