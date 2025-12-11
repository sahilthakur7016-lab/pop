# Quiz Application API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <access_token>
```

---

## 🔐 Auth APIs

### 1. Register
**POST** `/auth/register`

**Body:**
```json
{
  "name": "Rahul",
  "email": "rahul@example.com",
  "password": "123456",
  "role": "student"
}
```

**Response:**
```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "user": {
    "id": "...",
    "name": "Rahul",
    "email": "rahul@example.com",
    "role": "student"
  }
}
```

### 2. Login
**POST** `/auth/login`

**Body:**
```json
{
  "email": "rahul@example.com",
  "password": "123456"
}
```

**Response:**
```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "user": {
    "id": "...",
    "role": "student"
  }
}
```

### 3. Refresh Token
**POST** `/auth/refresh`

**Body:**
```json
{
  "refreshToken": "..."
}
```

### 4. Logout
**POST** `/auth/logout`

**Headers:** `Authorization: Bearer <token>`

---

## 🧑‍🏫 Admin APIs

*All admin endpoints require ADMIN role*

### 1. Create Section
**POST** `/admin/sections`

**Body:**
```json
{
  "name": "Quant",
  "description": "Math section"
}
```

### 2. Get All Sections
**GET** `/admin/sections`

### 3. Create Quiz
**POST** `/admin/quizzes`

**Body:**
```json
{
  "title": "CAT Mock Test 1",
  "description": "Full-length mock",
  "duration": 180,
  "totalMarks": 300,
  "startTime": "2025-07-21T10:00:00Z",
  "endTime": "2025-07-21T12:00:00Z",
  "sections": ["quant", "verbal", "lr"]
}
```

### 4. Get Quiz Details
**GET** `/admin/quizzes/:quizId`

### 5. Publish Quiz
**PATCH** `/admin/quizzes/:quizId/publish`

### 6. Create Single Question
**POST** `/admin/questions`

**Body:**
```json
{
  "quizId": "123",
  "sectionId": "quant",
  "questionText": "What is 5+7?",
  "questionImage": null,
  "options": [
    {"id": 1, "text": "10"},
    {"id": 2, "text": "12"},
    {"id": 3, "text": "14"},
    {"id": 4, "text": "None"}
  ],
  "correctOptionId": 2,
  "difficulty": "easy",
  "marks": 3,
  "negativeMarks": -1,
  "type": "mcq"
}
```

### 7. Bulk Upload Questions
**POST** `/admin/questions/bulk`

**Form Data:**
- `file`: CSV file
- `quizId`: Quiz ID

**CSV Format:**
```csv
sectionId,questionText,option1,option2,option3,option4,correctOption,marks,negativeMarks,difficulty,type
quant,What is 5+7?,10,12,14,None,2,3,-1,easy,mcq
```

---

## 🎓 Student Quiz Flow APIs

*All student endpoints require STUDENT role*

### 1. Get Available Quizzes
**GET** `/student/quizzes`

**Response:**
```json
[
  {
    "_id": "...",
    "title": "CAT Mock Test 1",
    "description": "...",
    "duration": 180,
    "startTime": "...",
    "endTime": "...",
    "isAttempted": false
  }
]
```

### 2. Start Quiz
**POST** `/student/quizzes/:quizId/start`

**Response:**
```json
{
  "quizId": "123",
  "attemptId": "xyz987",
  "duration": 180,
  "serverTime": "2025-07-20T10:15:00Z"
}
```

### 3. Get Question
**GET** `/student/attempts/:attemptId/questions/:questionNo`

**Response:**
```json
{
  "questionId": "q123",
  "section": "Quant",
  "questionNo": 8,
  "questionText": "The arithmetic mean of ...?",
  "options": [
    {"id": 1, "text": "70"},
    {"id": 2, "text": "58"},
    {"id": 3, "text": "68"},
    {"id": 4, "text": "98"}
  ],
  "status": "answered",
  "markedForReview": false,
  "selectedOptionId": 2
}
```

### 4. Save Answer
**POST** `/student/attempts/:attemptId/answer`

**Body:**
```json
{
  "questionId": "q123",
  "selectedOptionId": 2,
  "markedForReview": false
}
```

### 5. Mark for Review
**POST** `/student/attempts/:attemptId/review`

**Body:**
```json
{
  "questionId": "q123",
  "markedForReview": true
}
```

### 6. Get Remaining Time
**GET** `/student/attempts/:attemptId/remaining-time`

**Response:**
```json
{
  "remainingTime": 5400,
  "serverTime": "2025-07-20T10:15:00Z"
}
```

### 7. Submit Quiz
**POST** `/student/attempts/:attemptId/submit`

### 8. Log Activity (Tab Switch, etc.)
**POST** `/student/attempts/:attemptId/log?type=tab_switch`

**Body:**
```json
{
  "metadata": {}
}
```

---

## 📊 Result APIs

### 1. Get Result
**GET** `/student/attempts/:attemptId/result`

*Requires STUDENT role and ownership of attempt*

**Response:**
```json
{
  "score": 120,
  "correct": 40,
  "wrong": 10,
  "notAttempted": 20,
  "sectionWise": [
    {
      "section": "Quant",
      "sectionId": "quant",
      "correct": 20,
      "wrong": 5,
      "notAttempted": 10
    },
    {
      "section": "Verbal",
      "sectionId": "verbal",
      "correct": 10,
      "wrong": 3,
      "notAttempted": 5
    }
  ]
}
```

### 2. Get Leaderboard
**GET** `/leaderboard/:quizId?limit=100`

*Public endpoint (requires authentication but any role)*

**Response:**
```json
[
  {
    "rank": 1,
    "student": {
      "id": "...",
      "name": "Rahul",
      "email": "rahul@example.com"
    },
    "score": 250,
    "correct": 50,
    "wrong": 5,
    "notAttempted": 0,
    "submitTime": "..."
  }
]
```

---

## Error Responses

All errors follow this format:
```json
{
  "statusCode": 400,
  "timestamp": "2025-07-20T10:15:00.000Z",
  "path": "/api/auth/login",
  "message": "Invalid credentials"
}
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

