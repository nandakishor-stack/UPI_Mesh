# UPI Mesh — Offline Digital Payment System

<p align="center">
  <strong>Making Digital Payments Possible Beyond Internet Connectivity</strong>
</p>

<p align="center">
  A full-stack prototype exploring secure, offline-first digital payments using device-to-device mesh networking and deferred transaction settlement.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-17-orange?logo=openjdk" alt="Java 17" />
  <img src="https://img.shields.io/badge/Spring%20Boot-3.3.5-brightgreen?logo=springboot" alt="Spring Boot" />
  <img src="https://img.shields.io/badge/React-19-blue?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Vite-8-purple?logo=vite" alt="Vite" />
  <img src="https://img.shields.io/badge/Database-H2-lightgrey" alt="H2 Database" />
</p>

---

## Overview

UPI Mesh is an offline-first digital payment system prototype designed to explore how payments can be initiated and transferred even when conventional internet connectivity is unavailable.

Traditional digital payment applications generally depend on an active internet connection to communicate with payment servers. This creates challenges in areas with poor connectivity, remote locations, and temporary network outages.

UPI Mesh explores an alternative approach: **device-to-device mesh communication with deferred transaction settlement.**

Instead of requiring every device to communicate directly with a central server, payment information can be packaged and relayed through nearby devices until a device with internet connectivity becomes available.

The backend then processes the uploaded payment information and handles settlement.

## Key Features

- **Offline-first payment concept:** Explore payment initiation without continuous internet connectivity.
- **Mesh-based communication:** Model how payment packets can move between participating devices.
- **Deferred settlement:** Process transactions when connectivity becomes available.
- **Secure backend architecture:** Built using Java and Spring Boot.
- **Full-stack interface:** React-based frontend with a separate backend service.
- **Transaction-oriented design:** Explore payment processing and backend state management.
- **Interactive user interface:** Built with reusable React components and modern frontend tooling.

## System Architecture

```text
             SENDER DEVICE
                   |
                   v
          Create Payment Request
                   |
                   v
          Generate Payment Packet
                   |
                   v
          Device-to-Device Mesh
                   |
          +--------+--------+
          |                 |
          v                 v
       Device A          Device B
          |                 |
          +--------+--------+
                   |
                   v
            Bridge Device
          (Internet Available)
                   |
                   v
             REST API
                   |
                   v
          Spring Boot Backend
                   |
                   v
          Transaction Processing
                   |
                   v
          Database / Settlement
```

*Conceptual architecture of the offline payment workflow.*

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite |
| Styling | Tailwind CSS 4 |
| Routing | React Router |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Java 17 |
| Framework | Spring Boot 3.3.5 |
| Security | Spring Security |
| Persistence | Spring Data JPA |
| Database | H2 Database |
| Build Tool | Maven |

## Project Structure

```text
UPI_Mesh/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   │
│   └── pom.xml
│
└── README.md
```

*Simplified project layout; consult the source directories for the complete structure.*

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Java Development Kit (JDK 17 or later)
- Node.js and npm
- Git
- Maven (or a Maven wrapper, if included)

### 1. Clone the Repository

```bash
git clone https://github.com/nandakishor-stack/UPI_Mesh.git

cd UPI_Mesh
```

### 2. Start the Backend

Open a terminal:

```bash
cd backend
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

The backend should start on:

```text
http://localhost:8080
```

### 3. Start the Frontend

Open another terminal from the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal, typically:

```text
http://localhost:5173
```

Open that URL in your browser.

## How the System Works

The proposed payment workflow consists of the following stages:

**1. Payment Initiation**

The sender creates a payment request containing the relevant transaction information.

**2. Packet Creation**

The payment information is packaged for transmission through the mesh network.

**3. Device-to-Device Relaying**

Participating devices can relay payment packets toward a device that has internet connectivity.

**4. Bridge Connectivity**

A bridge device uploads the queued payment information to the backend when connectivity becomes available.

**5. Backend Processing**

The Spring Boot backend receives and processes the uploaded payment information.

**6. Settlement**

The transaction is processed through the backend's settlement workflow.

## Engineering Concepts

This project explores several important software engineering concepts:

- Full-stack application architecture
- REST API development
- Backend service design
- Offline-first application design
- Device-to-device communication concepts
- Deferred transaction processing
- Database persistence
- Secure application development
- Frontend and backend integration

## Current Scope and Limitations

UPI Mesh is an educational prototype and research-oriented implementation.

It is not an official UPI application and does not connect to NPCI or real banking infrastructure.

Real-world deployment would require additional engineering, including:

- Actual Bluetooth Low Energy (BLE) or Wi-Fi Direct communication.
- Robust device authentication and cryptographic key management.
- Persistent, fault-tolerant transaction processing.
- Distributed idempotency and concurrency protection.
- Banking and regulatory integration.
- Security audits and production-grade infrastructure.

## Future Enhancements

- Integrate real Bluetooth Low Energy communication.
- Develop a dedicated Android application.
- Improve offline transaction synchronization.
- Introduce stronger distributed transaction guarantees.
- Implement comprehensive security and audit mechanisms.
- Add automated integration and load testing.
- Explore scalable production deployment.

## Learning Outcomes

Building UPI Mesh provides practical exposure to full-stack development, backend architecture, database integration, offline-first system design, and the challenges involved in designing reliable transaction-processing systems.

---

## Author

**Nanda Kishor Manna**

B.Tech – Electronics and Communication Engineering

GitHub: [@nandakishor-stack](https://github.com/nandakishor-stack)

Project: [UPI_Mesh](https://github.com/nandakishor-stack/UPI_Mesh)

---

<p align="center">
  <strong>Exploring the future of offline-first digital payments.</strong>
</p>
