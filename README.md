# 🚖 Tranzit - Universal Mobility Super App

**Tranzit** is a next-generation mobility platform designed to unify fragmentation in urban transportation. It connects users with various commuting options seamlessly, featuring real-time booking, digital wallets, and ride tracking.

## 🚀 Features

* **📱 Smart Booking Interface:** Intuitive UI for booking rides instantly.
* **💳 Digital Wallet:** Integrated wallet system for secure and fast payments.
* **📍 Live Tracking:** Real-time location tracking for drivers and riders.
* **📜 Ride History:** Comprehensive logs of past trips and transactions.
* **🔐 Secure Authentication:** Robust user login and profile management.
* **⚡ High Performance:** Built with TypeScript for type-safe, scalable code.

## 🛠️ Tech Stack

### **Frontend (Web)**
* **Framework:** React (TypeScript)
* **Styling:** CSS / Tailwind
* **State Management:** React Hooks
* **Build Tool:** Vite

### **Backend (API)**
* **Runtime:** Node.js
* **Language:** TypeScript
* **Database:** SQL (via `init_db` scripts)
* **Architecture:** MVC (Model-View-Controller)

---

## ⚙️ Getting Started

This project is organized as a monorepo:
* `/src`: Backend API logic (Controllers, Routes)
* `/web_frontend`: The React User Interface

### **1. Prerequisites**
* Node.js (v16 or higher)
* npm or yarn

### **2. Backend Setup**
Navigate to the root directory and install dependencies:
```bash
npm install
# Set up your environment variables
cp .env.example .env
# Run the backend
npm run dev