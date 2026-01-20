# CRM Application

A full-stack CRM (Customer Relationship Management) application for managing contacts, companies, and deals.

## Tech Stack

- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React + Vite + Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Deployment**: Docker + Docker Compose

## Features

- **Contacts Management**: Create, read, update, delete contacts with company associations
- **Companies Management**: Manage companies with associated contacts and deals
- **Deals Pipeline**: Track deals through stages (Lead → Qualified → Proposal → Negotiation → Closed Won/Lost)
- **Dashboard**: View summary statistics and deal metrics
- **Kanban Board**: Visual deal pipeline management

## Quick Start with Docker

### Prerequisites

- Docker and Docker Compose installed

### Production Deployment

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

The application will be available at http://localhost

### Development with Docker

```bash
# Start development environment with hot reload
docker-compose -f docker-compose.dev.yml up --build

# Backend: http://localhost:3000
# Frontend: http://localhost:5173
```

## Local Development (Without Docker)

### Prerequisites

- Node.js 20+
- npm

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Run database migrations
npm run db:migrate

# Start development server
npm run dev
```

The API will be available at http://localhost:3000

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at http://localhost:5173

## API Endpoints

### Contacts
- `GET /api/contacts` - List contacts (paginated)
- `GET /api/contacts/:id` - Get contact
- `POST /api/contacts` - Create contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact

### Companies
- `GET /api/companies` - List companies (paginated)
- `GET /api/companies/:id` - Get company with contacts
- `POST /api/companies` - Create company
- `PUT /api/companies/:id` - Update company
- `DELETE /api/companies/:id` - Delete company

### Deals
- `GET /api/deals` - List deals (paginated, filterable by stage)
- `GET /api/deals/:id` - Get deal
- `GET /api/deals/stages` - Get available stages
- `POST /api/deals` - Create deal
- `PUT /api/deals/:id` - Update deal
- `DELETE /api/deals/:id` - Delete deal

### Health
- `GET /health` - Health check endpoint

## Environment Variables

### Backend

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment | `development` |
| `DATABASE_URL` | SQLite database path | `file:./dev.db` |

## Project Structure

```
crm-app/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Express server
│   │   ├── lib/prisma.ts     # Prisma client
│   │   └── routes/           # API routes
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/            # React pages
│   │   ├── layouts/          # Layout components
│   │   ├── services/         # API client
│   │   └── types/            # TypeScript types
│   ├── nginx.conf            # Production nginx config
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml        # Production compose
├── docker-compose.dev.yml    # Development compose
└── README.md
```

## License

ISC
