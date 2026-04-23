# Room.io 🏠

> **Manage your room, together** — A full-stack bachelor room sharing platform

## Quick Start

### Backend
```bash
cd backend
npm install
# Configure .env (copy from .env.example)
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npx expo start --web
```

### Requirements
- Node.js 18+
- MySQL 8+ (local or Docker)

### Default Super Admin
- Email: `admin@room.io`
- Password: `SuperAdmin123!`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native (Expo) |
| Navigation | React Navigation |
| State | Zustand |
| Backend | Node.js + Express |
| Database | MySQL + Sequelize |
| Auth | JWT + bcrypt |

## Features
- 🏠 Create & join rooms with unique codes
- 💰 Track shared expenses with equal/custom/percentage splits
- 👥 Manage members with granular permissions
- 💳 Net settlement calculations between roommates
- 🔔 Real-time notifications
- 🎨 Super Admin style editor
- 📱 PWA — install from Chrome on mobile
