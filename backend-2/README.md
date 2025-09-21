# School Payment and Dashboard - Backend API

This repository contains the backend microservice for the School Payment and Dashboard application. It is a REST API built with Node.js, Express, and TypeScript, designed to handle user authentication, payment processing, and transaction management.

## Features

* **User Authentication**: Secure user registration and login using JSON Web Tokens (JWT).
* **Payment Gateway Integration**: Create payment links by integrating with the Edviron payment API.
* **Webhook Handling**: Receive and process real-time payment status updates via webhooks.
* **Transaction Management**: Advanced endpoints to fetch and filter transaction data.
* **Database Integration**: Uses MongoDB Atlas for robust data storage with Mongoose.
* **Robust Logging**: Implemented with Winston for detailed logging of events and errors, with outputs to both the console and log files.
* **Scalability Features**: Includes pagination and sorting for transaction list endpoints.
* **Secure & Organized**: Code is structured for maintainability and follows security best practices.

## Tech Stack

* **Backend**: Node.js, Express.js
* **Language**: TypeScript
* **Database**: MongoDB with Mongoose
* **Authentication**: JSON Web Tokens (JWT), bcryptjs
* **API Client**: Axios
* **Logging**: Winston
* **Development**: ts-node-dev, nodemon

## 🚀 Getting Started

Follow these instructions to set up and run the project locally.

### Prerequisites

* [Node.js](https://nodejs.org/) (v18.x or later)
* [npm](https://www.npmjs.com/)
* [Git](https://git-scm.com/)
* A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account for the database URI.

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <YOUR_REPOSITORY_URL>
    cd school-payment-backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of the project and add the following variables.

    ```env
    # MongoDB Atlas Connection String
    MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/yourDatabaseName

    # JWT Authentication
    JWT_SECRET=yourSuperSecretKeyForJwt

    # Payment Gateway Credentials
    PG_KEY=edvtest01
    API_KEY=eyJhbGciOiJIUzI...
    SCHOOL_ID=65b0e6293e9f76a9694d84b4

    # Payment API URLs
    PAYMENT_API_URL=[https://dev-vanilla.edviron.com/erp/create-collect-request](https://dev-vanilla.edviron.com/erp/create-collect-request)
    PAYMENT_STATUS_API_URL_BASE=[https://dev-vanilla.edviron.com/erp/collect-request](https://dev-vanilla.edviron.com/erp/collect-request)
    CALLBACK_URL=http://localhost:3000/payment-success

    # Server Port
    PORT=5001
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The server will start on the port specified in your `.env` file (e.g., `http://localhost:5001`).

## 📖 API Documentation

All protected routes require a `Bearer Token` in the `Authorization` header.

### 1. Authentication

* **`POST /api/auth/register`**
    * **Description**: Registers a new user.
    * **Access**: Public
    * **Body**:
        ```json
        {
          "name":"test user",
          "email": "test@example.com",
          "password": "password123"
        }
        ```
    * **Response**:
        ```json
        {
          "_id": "68...",
          "email": "test@example.com",
          "name":"test user"
          "token": "eyJ..."
        }
        ```

* **`POST /api/auth/login`**
    * **Description**: Logs in an existing user.
    * **Access**: Public
    * **Body**:
        ```json
        {
          "email": "test@example.com",
          "password": "password123"
        }
        ```
    * **Response**: 
        ```json
        {
          "_id": "68...",
          "email": "test@example.com",
          "name":"test user"
          "token": "eyJ..."
        }
        ```

### 2. Payments

* **`POST /api/payments/create-payment`**
    * **Description**: Creates a new payment request and returns a payment URL.
    * **Access**: Private
    * **Body**:
        ```json
        {
          "amount": 1500,
          "student_info": {
            "name": "Test",
            "id": "STUDENT123",
            "email": "test@example.com"
          }
        }
        ```
    * **Response**:
        ```json
        {
          "collect_user_id": "some_id",
          "collect_request_url" : "[https://dev-vanilla.edviron.com/collect/](https://dev-vanilla.edviron.com/collect/)...",
          "sign" : "signed jwt key",
          "message": "Payment link created successfully",
        }
        ```

* **`POST /api/payments/webhook`**
    * **Description**: Public endpoint to receive payment status updates from the payment gateway.
    * **Access**: Public
    * **Body**: See [Sample Webhook Payload](#sample-webhook-payload).

* **`GET /api/payments/check-status/:collectId`**
    * **Description**: Manually checks the status of a payment by calling the payment gateway.
    * **Access**: Private
    * **Params**: `collectId` (the `orderId` returned from the create-payment endpoint).

### 3. Transactions

* **`GET /api/transactions`**
    * **Description**: Fetches a paginated and sorted list of all transactions.
    * **Access**: Private
    * **Query Params**:
        * `page` (number, default: 1)
        * `limit` (number, default: 10)
        * `sort` (string, e.g., `createdAt`, default: `createdAt`)
        * `order` (string, `asc` or `desc`, default: `asc`)
    * **Example**: `/api/transactions?page=1&limit=5&sort=payment_time&order=desc`

* **`GET /api/transactions/school/:schoolId`**
    * **Description**: Fetches all transactions for a specific school.
    * **Access**: Private
    * **Params**: `schoolId`.

* **`GET /api/transactions/status/:customOrderId`**
    * **Description**: Fetches the current status of a transaction from the local database.
    * **Access**: Private
    * **Params**: `customOrderId` (the `orderId`).

## 🪵 Logging

The application uses **Winston** for logging.

* In development, logs are printed to the console with color coding.
* In production (or when running locally), logs are saved to two files in the project root:
    * `combined.log`: All logs (`info` level and below).
    * `error.log`: Only `error` level logs.

This is especially useful for auditing incoming webhook events and debugging transaction failures.

### Sample Webhook Payload

Use this payload in Postman to simulate a successful payment webhook to the `/api/payments/webhook` endpoint. Replace the `order_id` with a real ID from your database.

```json
{
  "status": 200,
  "order_info": {
    "order_id": "REAL_ORDER_ID_FROM_DB",
    "order_amount": 1500,
    "transaction_amount": 1500,
    "gateway": "Netbanking",
    "bank_reference": "T20250920135501",
    "status": "success",
    "payment_mode": "netbanking",
    "payemnt_details": "HDFCNET",
    "Payment_message": "Transaction Success",
    "payment_time": "2025-09-20T13:55:25.123Z",
    "error_message": "NA"
  }
}