# SaaS Platform Frontend

React-based frontend for the SaaS Platform application with complete user management, subscription, analytics, and GTM features.

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

```bash
npm install
# or
yarn install
```

### Development

```bash
npm run dev
# or
yarn dev
```

Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
# or
yarn build
```

## Project Structure

```
src/
├── pages/          # Page components
├── components/     # Reusable components
├── services/       # API services
├── store/         # Redux store
├── hooks/         # Custom hooks
├── contexts/      # Context API
├── utils/         # Utility functions
├── styles/        # CSS files
└── App.jsx        # Root component
```

## Features

- Authentication & Authorization
- Organization Management
- User Role Management
- Subscription Management
- Feature Flags
- Referral Program
- Partner Ecosystem
- Audit & Activity Logs
- GTM Analytics
- Email Verification

## Environment Variables

Create a `.env` file based on `.env.example`:

```
VITE_API_BASE_URL=http://localhost:5000/api
```
