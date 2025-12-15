# TRANZIT - Multi-Platform Ride Hailing Service

TRANZIT is a full-stack mobility application featuring a Node.js backend, React web frontend, and Flutter mobile application. It includes real-time ride matching, geospatial tracking, and a modern UI.

## 🚀 Tech Stack

### Backend (`/`)
- **Runtime**: Node.js
- **Framework**: Express.js, Socket.IO (Real-time)
- **Database**: PostgreSQL with PostGIS (via Supabase)
- **Language**: TypeScript

### Frontend (`/web_frontend`)
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

### Mobile (`/flutter_app`)
- **Framework**: Flutter
- **State Management**: Riverpod
- **Maps**: Flutter Map

---

## 🛠️ Setup & Run

### Prerequisites
- Node.js (v18+)
- PostgreSQL (or Supabase URL)
- Flutter SDK (for mobile)

### 1. Backend Setup
```bash
# Install dependencies
npm install

# Setup Environment
# Copy .env.example to .env and fill in your DB credentials
cp .env.example .env

# Run Development Server
npm run dev
```

### 2. Frontend Setup
```bash
cd web_frontend

# Install dependencies
npm install

# Run Development Server
npm run dev
```

### 3. Mobile Setup
```bash
cd flutter_app

# Install dependencies
flutter pub get

# Run on Emulator/Device
flutter run
```

## 📂 Project Structure
- `src/` - Backend source code (Controllers, Routes, Services)
- `sql/` - Database schema and SQL functions
- `web_frontend/` - React Web Application
- `flutter_app/` - Flutter Mobile Application

## 🏗️ System Architecture
The system follows a microservices-ready architecture:
1.  **Client Layer**:
    *   **Mobile App (Flutter)**: For Drivers and Passengers. Handles GPS tracking and real-time updates.
    *   **Web Portal (React)**: Admin dashboard and passenger web booking interface.
2.  **API Layer**:
    *   **REST API (Express)**: Handles authentication, booking management, and user profiles.
    *   **WebSocket (Socket.IO)**: Manages real-time driver tracking, ride requests, and status updates.
3.  **Data Layer**:
    *   **PostgreSQL + PostGIS**: Stores relational data and performs high-performance geospatial queries (e.g., "Find drivers within 5km").

## ✨ Key Features
*   **Real-time Ride Matching**: Intelligent algorithms to match passengers with the nearest available drivers.
*   **Live Tracking**: WebSocket-based real-time location updates on the map.
*   **Geospatial Search**: Utilizes PostGIS to efficiently query massive datasets of location data.
*   **Multi-Platform**: Native experience on iOS/Android (Flutter) and Web (React).
*   **OTP Authentication**: Secure phone number verification flow.

## 🗺️ Roadmap ("What we are doing")
- [x] **MVP Core**: Basic Server, Database, and Web Frontend structure.
- [x] **Authentication**: Phone number login with OTP.
- [x] **Geospatial Engine**: PostGIS integration for location queries.
- [ ] **Mobile Integration**: Connect Flutter app to Backend API.
- [ ] **Driver App**: Toggle "Online/Offline" status and accept rides.
- [ ] **Payment Gateway**: Integration with Razorpay/Stripe.
- [ ] **Admin Dashboard**: Analytics and user management.

## 🤝 Contributing
1. Fork the repository
2. Create feature branch (`git checkout -b feature/NewFeature`)
3. Commit changes (`git commit -m 'Add NewFeature'`)
4. Push to branch (`git push origin feature/NewFeature`)
5. Open a Pull Request
