# Room.io

> Manage your room, together. A full-stack bachelor room sharing platform.

Room.io helps roommates create shared rooms, invite members with join codes, track shared expenses, calculate dues, manage permissions, and settle balances.

## Quick Start

### Backend
```bash
cd backend
npm install
# Configure .env from .env.example
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npx expo start --web
```

## Requirements

- Node.js 18+
- MySQL 8+

## Default Super Admin

- Email: `admin@room.io`
- Password: `SuperAdmin123!`

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React Native with Expo |
| Navigation | React Navigation |
| State | Zustand |
| Backend | Node.js with Express |
| Database | MySQL with Sequelize |
| Auth | JWT and bcrypt |

## Features

- Create and join rooms with unique join codes
- Track shared expenses with equal, custom, and percentage splits
- Manage members with per-room roles and permissions
- Calculate net settlement balances between roommates
- Send and read app notifications
- Edit global styles from the Super Admin style editor
- Install as a PWA from Chrome on mobile
