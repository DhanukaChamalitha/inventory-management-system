# Enterprise Inventory Management System

A scalable, microservices-based full-stack application designed to streamline product cataloging, track inventory in real-time, and provide robust system alerts.

## 🚀 Features

- **Microservices Architecture:** Independently scalable services for Products, Inventory, and Notifications routed through a Spring Cloud API Gateway.
- **Real-Time Event Processing:** Utilizes Apache Kafka for asynchronous communication and data consistency across services.
- **Modern User Interface:** Built with React 19, TypeScript, and Tailwind CSS for a highly responsive and seamless user experience.
- **Secure Authentication:** Implementation of Spring Security for robust API protection.
- **Containerized Infrastructure:** Fully Dockerized environment (including PostgreSQL, Kafka, and Zookeeper) managed via Docker Compose for easy deployment.

## 🛠️ Technology Stack

**Frontend:**
- React (v19), TypeScript, Vite
- Tailwind CSS
- Redux Toolkit & React Router

**Backend:**
- Java 21 & Spring Boot 3
- Spring Cloud (API Gateway)
- Spring Data JPA & Spring Security

**Infrastructure & Database:**
- PostgreSQL
- Apache Kafka & Zookeeper
- Docker & Docker Compose

## 📦 Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) and Docker Compose installed.
- [Java 21](https://jdk.java.net/21/) installed.
- [Node.js](https://nodejs.org/) (v18+) installed.

### Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd inventory-management-system
   ```

2. **Start the Infrastructure (Database & Kafka):**
   ```bash
   docker-compose up -d
   ```

3. **Run the Backend Microservices:**
   Navigate into the `backend` directory and start each service using Maven or your IDE.

4. **Start the Frontend Application:**
   ```bash
   cd frontend/inventory-web
   npm install
   npm run dev
   ```
   The application will be accessible at `http://localhost:5173` (or the port specified by Vite).

## 📂 Project Structure
- `/backend`: Contains the Java Spring Boot microservices (API Gateway, Product, Inventory, Notification).
- `/frontend/inventory-web`: Contains the React application.
- `docker-compose.yml`: Infrastructure configuration for Postgres and Kafka.
