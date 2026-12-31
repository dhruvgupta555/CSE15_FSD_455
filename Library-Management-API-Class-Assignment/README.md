# Library Management API – Class Assignment

A REST API for a small library built with **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**. It allows a librarian to manage books, issue a book to a student, and record book returns.

## Folder Structure

```text
Library-Management-API-Class-Assignment/
├── models/
│   ├── Book.js
│   └── Issue.js
├── controllers/
│   ├── bookController.js
│   └── issueController.js
├── routes/
│   ├── bookRoutes.js
│   └── issueRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from `.env.example` (or update `MONGO_URI` if using MongoDB Atlas):
   ```env
   PORT=3000
   MONGO_URI=mongodb://127.0.0.1:27017/librarydb
   ```
3. Start the server:
   ```bash
   npm start
   ```
   For auto-reload during development:
   ```bash
   npm run dev
   ```

## Data Models

### Book (`models/Book.js`)
| Field | Type | Rule |
| --- | --- | --- |
| `title` | String | Required |
| `author` | String | Required |
| `copies` | Number | Required, cannot be negative (`min: 0`) |

### Issue (`models/Issue.js`)
| Field | Type | Rule |
| --- | --- | --- |
| `studentName` | String | Required |
| `bookId` | ObjectId | Required, refers to `Book` |
| `status` | String | `Issued` (default) or `Returned` |
| `issueDate` | Date | Defaults to current date |

## API Endpoints

### Module 1: Book Management (`/api/books`)

| Method | Endpoint | Task | Status Codes |
| --- | --- | --- | --- |
| `POST` | `/api/books` | Add a new book | `201`, `400`, `500` |
| `GET` | `/api/books` | Get all books | `200`, `500` |
| `GET` | `/api/books/:id` | Get one book | `200`, `400`, `404`, `500` |
| `PUT` | `/api/books/:id` | Update a book | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/books/:id` | Delete a book | `200`, `400`, `404`, `500` |

### Module 2: Issue and Return (`/api/issues`)

| Method | Endpoint | Task | Status Codes |
| --- | --- | --- | --- |
| `POST` | `/api/issues` | Issue a book | `201`, `400`, `404`, `500` |
| `GET` | `/api/issues` | Get all issue records with book details | `200`, `500` |
| `PUT` | `/api/issues/:id/return` | Return a book | `200`, `400`, `404`, `500` |

## Business Rules Enforced
- A book can be issued only if it exists and has at least `1` copy.
- Issuing a book atomically decreases its `copies` by `1` (with rollback if saving the issue record fails).
- Returning a book atomically sets `status` to `Returned` and increases the book's `copies` by `1`.
- An issue record that is already `Returned` cannot be returned again (`400 Bad Request`).
- Invalid ObjectIds, missing required fields, malformed JSON, and negative `copies` return `400 Bad Request`.
- Missing books, issue records, or unknown routes return `404 Not Found`.

## Postman Testing Examples

Base URL: `http://localhost:3000`

### 1. Add a Book
- `POST /api/books`
- Headers: `Content-Type: application/json`
- Body:
  ```json
  {
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "copies": 3
  }
  ```

### 2. Get All Books
- `GET /api/books`

### 3. Get One Book
- `GET /api/books/<bookId>`

### 4. Update a Book
- `PUT /api/books/<bookId>`
- Body:
  ```json
  {
    "copies": 5
  }
  ```

### 5. Delete a Book
- `DELETE /api/books/<bookId>`

### 6. Issue a Book
- `POST /api/issues`
- Body:
  ```json
  {
    "studentName": "Dhruv Gupta",
    "bookId": "<bookId>"
  }
  ```

### 7. Get All Issues (with populated Book details)
- `GET /api/issues`

### 8. Return a Book
- `PUT /api/issues/<issueId>/return`

### Error Cases to Verify in Postman
- `POST /api/books` with `"copies": -1` → `400`
- `GET /api/books/invalid-id` → `400`
- `GET /api/books/64b0f0f0f0f0f0f0f0f0f0f0` → `404`
- `POST /api/issues` when book has `0` copies → `400`
- `POST /api/issues` with non-existent `bookId` → `404`
- `PUT /api/issues/<issueId>/return` called a second time → `400`
