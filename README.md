# AdsPulse — Advertising Campaign Analytics & Optimization Platform

AdsPulse is a full-stack advertising analytics platform that helps users monitor Google Ads campaign performance, understand important metrics, identify performance issues, and generate actionable insights through transparent, rule-based analysis.

It connects with Google Ads through OAuth 2.0 and provides a centralized dashboard for campaign analytics, performance monitoring, and report generation.

> **Note:** AdsPulse is an analytics and reporting companion. It does not automatically create, modify, pause, or optimize live Google Ads campaigns.

## Live Demo

**Live Application:** https://ads-pulse-delta.vercel.app/

**Source Code:** https://github.com/nikita-9112/AdsPulse

Explore the platform using its demo mode to understand the dashboard and analytics features with sample advertising data.

## Features

- **Google Ads Integration:** Connect Google Ads accounts using OAuth 2.0.
- **Secure Authentication:** User registration, login, JWT authentication, and HttpOnly cookie-based sessions.
- **Campaign Management:** View accessible accounts, campaigns, and campaign details.
- **Performance Analytics:** Track impressions, clicks, cost, conversions, CTR, CPC, conversion rate, and other KPIs.
- **Interactive Dashboard:** Visualize campaign performance using charts and KPI cards.
- **Rule-Based Insights:** Identify issues such as low CTR and campaigns with no conversions.
- **Insight Management:** Review and dismiss generated insights.
- **Report Generation:** Generate and download campaign reports in CSV and PDF formats.
- **Demo Mode:** Explore the platform using clearly labelled sample advertising data.
- **Responsive Interface:** Designed for desktop, tablet, and mobile screens.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Charts | Recharts |
| Backend | Node.js, Express.js, TypeScript |
| Database | PostgreSQL, Neon |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Google Integration | Google Ads API, OAuth 2.0 |
| Security | Helmet, AES-256-GCM token encryption |
| Report Storage | Cloudinary |
| Testing | Vitest, React Testing Library, Supertest |
| Version Control | Git, GitHub |

## Architecture

AdsPulse follows a client-server architecture.

### Production Deployment Architecture

```text
             React Frontend
                  |
               Vercel
                  |
           /api (Proxy)
                  |
             Render
          Express Backend
                  |
       +----------+----------+
       |          |          |
   Auth API  Campaign API  Report API
       |          |          |
       +----------+----------+
                  |
          PostgreSQL (Neon)
                  |
       +----------+----------+
       |                     |
   Google Ads API        Cloudinary
   OAuth 2.0             Report Storage
```

The backend handles authentication, OAuth token management, campaign data retrieval, analytics calculations, insight generation, and report creation.

Google Ads refresh tokens are encrypted using AES-256-GCM before being stored.

## Project Structure

```text
AdsPulse/
├── client/             # React frontend
├── server/             # Express backend
├── docs/               # Project documentation
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL database or Neon account
- Google Cloud project with Google Ads API access for live integration

### 1. Clone the Repository

```bash
git clone https://github.com/nikita-9112/AdsPulse.git
cd AdsPulse
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create the required environment configuration files for the frontend and backend.

Configure the database connection, authentication secrets, encryption key, Google OAuth credentials, Google Ads API credentials, and frontend/backend URLs.

Refer to the project configuration and documentation for the required environment variable names.

**Never commit `.env` files, OAuth secrets, JWT secrets, or encryption keys to GitHub.**

### 5. Start the Backend

From the `server` directory:

```bash
npm run dev
```

### 6. Start the Frontend

From the `client` directory:

```bash
npm run dev
```

The frontend development server will display its local URL in the terminal.

## Testing

AdsPulse includes automated unit and integration tests.

### Backend Tests

```bash
cd server
npm test
```

### Frontend Tests

```bash
cd client
npm test
```

The test suite covers important areas such as:

- KPI calculations and edge cases.
- Campaign insight generation.
- JWT authentication utilities.
- OAuth token encryption.
- Authentication API integration.
- Express application health endpoint.

Manual browser testing was also performed to verify important user workflows.

## Documentation

Detailed project documentation is available in the [`docs/`](./docs/) directory.

| Document | Description |
|---|---|
| [Requirements](./docs/requirements.md) | Product scope and functional requirements |
| [Architecture](./docs/architecture.md) | System architecture and technology decisions |
| [Database Schema](./docs/database-schema.md) | Database models and relationships |
| [Database Diagram](./docs/entity-relationship-diagram.png) | Database models and relationships |
| [API Documentation](./docs/api-documentation.md) | Backend REST API endpoints |
| [Development Roadmap](./docs/development-roadmap.md) | Development phases and milestones |
| [Testing Plan](./docs/testing-plan.md) | Testing scenarios and test cases |

## Security Considerations

- Passwords are hashed using bcrypt.
- Authentication uses JWT stored in HttpOnly cookies.
- Google Ads OAuth refresh tokens are encrypted using AES-256-GCM.
- API routes enforce authentication and authorization.
- Sensitive credentials are managed through environment variables.
- AdsPulse does not perform automatic modifications to live advertising campaigns.

## Project Scope

AdsPulse is designed to make advertising performance data easier to understand and analyze.

The platform focuses on:

1. Centralized campaign performance monitoring.
2. Meaningful KPI calculations.
3. Transparent, rule-based performance insights.
4. Downloadable campaign reports.

It is intended as an analytics and decision-support tool rather than a replacement for Google Ads.

## Author

**Nikita Choudhary**

- GitHub: [nikita-9112](https://github.com/nikita-9112)
- LinkedIn: [nikitaa9112](https://www.linkedin.com/in/nikitaa9112)

---

**AdsPulse — Making advertising performance easier to understand.**