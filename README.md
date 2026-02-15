# Library Management System

A comprehensive web-based application for managing library operations, built with Spring Boot and Vanilla JavaScript.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## 🚀 Features

### Dashboard
- **Real-time Statistics**: View total books, active members, and active loans instantly.
- **Recent Activity**: Track the latest borrowing and returning transactions.

### Book Management
- **Cataloging**: Add, update, and remove books from the library inventory.
- **Search**: Find books by title or author.
- **Tracking**: Monitor available copies vs total copies.

### Member Management
- **Registration**: Register new library members.
- **Status**: Track active members.

### Circulation System
- **Borrowing**: Process book loans with automatic availability checks.
- **Returns**: Handle book returns and update inventory automatically.
- **History**: Maintain a record of all transactions.

## 🛠️ Tech Stack

### Backend
- **Java 17 / Spring Boot 2.7**: Robust REST API framework.
- **Spring Data JPA**: Efficient database abstraction.
- **MySQL**: Relational database for persistent storage.
- **JUnit 5 / Mockito**: Comprehensive unit testing suite.

### Frontend
- **HTML5 / CSS3**: Modern, responsive layout with a custom design system.
- **Vanilla JavaScript (ES6+)**: Lightweight client-side logic without heavy framework dependencies.
- **Mocha / Chai / Sinon**: Browser-based frontend testing suite.

## ⚙️ Prerequisites

- **Java Development Kit (JDK)**: Version 8 or higher (Java 17 recommended).
- **MySQL Server**: Version 8.0 or compatible.
- **Maven**: Build tool (wrapper included).

## 📥 Installation & Setup

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/your-username/library-management-system.git
    cd library-management-system
    ```

2.  **Database Configuration**
    - Ensure MySQL is running on `localhost:3306`.
    - Create a database named `library_db` (or update `application.properties`).
    - The application will automatically create the required tables on first run.

3.  **Run the Application**
    ```bash
    ./mvnw spring-boot:run
    ```

4.  **Access the Application**
    Open your browser and navigate to:
    **http://localhost:8080**

## 🧪 Testing

### Backend Unit Tests
Run the JUnit test suite to verify business logic:
```bash
./mvnw test
```

### Frontend Tests
Run the browser-based test suite for UI logic:
1. Start the application.
2. Navigate to **http://localhost:8080/test.html**.

## 📝 API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/books` | List all books |
| **POST** | `/api/books` | Add a new book |
| **GET** | `/api/members` | List all members |
| **POST** | `/api/transactions/borrow` | Borrow a book |
| **POST** | `/api/transactions/return/{id}` | Return a book |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
