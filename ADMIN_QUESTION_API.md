# Admin Question Management API - Complete Guide

## Overview
This guide covers all APIs for managing questions in the quiz system. Admin can create, read, update, and delete questions with full control over all fields like marks, negative marks, difficulty, type, etc.

## Base URL
```
http://localhost:3000/api/admin
```

## Authentication
All endpoints require JWT authentication with ADMIN role:
```
Authorization: Bearer <access-token>
```

---

## 📝 Question Management APIs

### 1. Create Question

**POST** `/admin/questions`

Add a new question to a specific section of a quiz.

**Request Body:**
```json
{
  "quizId": "507f1f77bcf86cd799439011",
  "sectionId": "quant",
  "questionText": "What is the value of 15 × 8?",
  "questionImage": "https://example.com/image.png",  // Optional
  "options": [
    {"id": 1, "text": "100"},
    {"id": 2, "text": "120"},
    {"id": 3, "text": "140"},
    {"id": 4, "text": "160"}
  ],
  "correctOptionId": 2,
  "marks": 3,
  "negativeMarks": -1,
  "difficulty": "medium",  // Optional: "easy", "medium", "hard" (default: "medium")
  "type": "mcq"  // Optional: "mcq", "numeric", "typed" (default: "mcq")
}
```

**Field Descriptions:**
- `quizId` (required): The ID of the quiz to add question to
- `sectionId` (required): Section name - must be one of the sections in the quiz (e.g., "quant", "verbal", "lr", "di")
- `questionText` (required): The question text
- `questionImage` (optional): URL to question image
- `options` (required): Array of 2-6 options
  - Each option must have unique `id` (number)
  - Each option must have `text` (string)
- `correctOptionId` (required): ID of the correct option (must match one of the option IDs)
- `marks` (required): Positive marks for correct answer (minimum: 0)
- `negativeMarks` (optional): Negative marks for wrong answer (default: 0)
- `difficulty` (optional): "easy", "medium", or "hard" (default: "medium")
- `type` (optional): "mcq", "numeric", or "typed" (default: "mcq")

**Response (201 Created):**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "quizId": "507f1f77bcf86cd799439011",
  "sectionId": "quant",
  "questionText": "What is the value of 15 × 8?",
  "options": [
    {"id": 1, "text": "100"},
    {"id": 2, "text": "120"},
    {"id": 3, "text": "140"},
    {"id": 4, "text": "160"}
  ],
  "correctOptionId": 2,
  "marks": 3,
  "negativeMarks": -1,
  "difficulty": "medium",
  "type": "mcq",
  "isActive": true,
  "createdAt": "2025-11-27T07:00:00.000Z",
  "updatedAt": "2025-11-27T07:00:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request`: Validation failed
  - "Quiz ID is required"
  - "At least 2 options are required"
  - "Option IDs must be unique"
  - "Correct option ID does not exist in options"
  - "Section is not part of this quiz"
- `404 Not Found`: Quiz not found

---

### 2. Get All Questions for a Quiz

**GET** `/admin/quizzes/:quizId/questions`

Get all questions for a specific quiz, grouped by section.

**Response (200 OK):**
```json
{
  "quizId": "507f1f77bcf86cd799439011",
  "quizTitle": "CAT Mock Test 1",
  "totalQuestions": 20,
  "questionsBySection": {
    "quant": [
      {
        "_id": "...",
        "questionText": "...",
        "options": [...],
        "marks": 3,
        "negativeMarks": -1,
        "difficulty": "medium"
      }
    ],
    "verbal": [...]
  }
}
```

---

### 3. Get Single Question

**GET** `/admin/questions/:questionId`

Get details of a specific question.

**Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "quizId": "507f1f77bcf86cd799439011",
  "sectionId": "quant",
  "questionText": "What is the value of 15 × 8?",
  "options": [...],
  "correctOptionId": 2,
  "marks": 3,
  "negativeMarks": -1,
  "difficulty": "medium",
  "type": "mcq",
  "isActive": true
}
```

---

### 4. Update Question

**PUT** `/admin/questions/:questionId`

Update any field of an existing question. Admin can modify marks, negative marks, difficulty, type, options, etc.

**Request Body (all fields optional):**
```json
{
  "questionText": "Updated question text?",
  "marks": 5,
  "negativeMarks": -2,
  "difficulty": "hard",
  "type": "numeric",
  "options": [
    {"id": 1, "text": "New Option 1"},
    {"id": 2, "text": "New Option 2"}
  ],
  "correctOptionId": 1
}
```

**Response (200 OK):**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "questionText": "Updated question text?",
  "marks": 5,
  "negativeMarks": -2,
  "difficulty": "hard",
  ...
}
```

**Note:** You can update any field. If updating `options`, make sure `correctOptionId` matches one of the new option IDs.

---

### 5. Delete Question

**DELETE** `/admin/questions/:questionId`

Soft delete a question (sets `isActive` to false).

**Response (200 OK):**
```json
{
  "message": "Question deleted successfully"
}
```

---

### 6. Bulk Upload Questions

**POST** `/admin/questions/bulk`

Upload multiple questions from a CSV file.

**Request (multipart/form-data):**
- `file`: CSV file
- `quizId`: Quiz ID string

**CSV Format:**
```csv
sectionId,questionText,option1,option2,option3,option4,correctOption,marks,negativeMarks,difficulty,type
quant,What is 5+7?,10,12,14,None,2,3,-1,easy,mcq
verbal,What is synonym of Happy?,Sad,Joyful,Angry,Tired,2,3,-1,medium,mcq
```

**Response (200 OK):**
```json
{
  "uploadLogId": "...",
  "totalRows": 10,
  "successCount": 8,
  "errorCount": 2,
  "errors": [
    {
      "row": 3,
      "error": "Section not found"
    }
  ]
}
```

---

## 📋 Complete Example: Adding Questions to a Quiz

### Step 1: Create Quiz
```bash
POST /api/admin/quizzes
{
  "title": "Math Test",
  "description": "Basic math test",
  "duration": 60,
  "totalMarks": 100,
  "startTime": "2025-12-01T10:00:00Z",
  "endTime": "2025-12-31T23:59:59Z",
  "sections": ["quant"]
}
```

### Step 2: Add Questions
```bash
POST /api/admin/questions
{
  "quizId": "<quiz-id-from-step-1>",
  "sectionId": "quant",
  "questionText": "What is 2 + 2?",
  "options": [
    {"id": 1, "text": "3"},
    {"id": 2, "text": "4"},
    {"id": 3, "text": "5"},
    {"id": 4, "text": "6"}
  ],
  "correctOptionId": 2,
  "marks": 3,
  "negativeMarks": -1,
  "difficulty": "easy",
  "type": "mcq"
}
```

### Step 3: Publish Quiz
```bash
PATCH /api/admin/quizzes/<quiz-id>/publish
```

---

## ✅ Validation Rules

1. **Options:**
   - Minimum 2 options required
   - Maximum 6 options allowed
   - Option IDs must be unique within a question
   - Option text cannot be empty

2. **Correct Option:**
   - Must match one of the option IDs
   - Cannot be null or undefined

3. **Section:**
   - Must be one of the sections defined in the quiz
   - Case-insensitive (automatically converted to lowercase)

4. **Marks:**
   - Must be a number
   - Cannot be negative
   - Required field

5. **Negative Marks:**
   - Optional (default: 0)
   - Usually negative number (e.g., -1, -0.5)

6. **Difficulty:**
   - Optional (default: "medium")
   - Must be: "easy", "medium", or "hard"

7. **Type:**
   - Optional (default: "mcq")
   - Must be: "mcq", "numeric", or "typed"

---

## 🎯 Best Practices for College-Level Exams

1. **Marks Distribution:**
   - Easy questions: 1-2 marks
   - Medium questions: 3-4 marks
   - Hard questions: 5-6 marks

2. **Negative Marking:**
   - Usually 1/3 or 1/4 of positive marks
   - Example: 3 marks → -1 negative marks

3. **Question Types:**
   - Use "mcq" for multiple choice
   - Use "numeric" for numerical answer type
   - Use "typed" for text-based answers

4. **Difficulty Levels:**
   - Mix of easy (30%), medium (50%), hard (20%)
   - Helps in proper evaluation

5. **Options:**
   - Always provide 4 options for MCQ
   - Make distractors realistic
   - Ensure only one correct answer

---

## 🔧 Testing with cURL

```bash
# Create Question
curl -X POST http://localhost:3000/api/admin/questions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "quizId": "YOUR_QUIZ_ID",
    "sectionId": "quant",
    "questionText": "What is 2 + 2?",
    "options": [
      {"id": 1, "text": "3"},
      {"id": 2, "text": "4"},
      {"id": 3, "text": "5"},
      {"id": 4, "text": "6"}
    ],
    "correctOptionId": 2,
    "marks": 3,
    "negativeMarks": -1,
    "difficulty": "easy",
    "type": "mcq"
  }'

# Get All Questions for Quiz
curl -X GET http://localhost:3000/api/admin/quizzes/YOUR_QUIZ_ID/questions \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update Question
curl -X PUT http://localhost:3000/api/admin/questions/YOUR_QUESTION_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "marks": 5,
    "negativeMarks": -2
  }'

# Delete Question
curl -X DELETE http://localhost:3000/api/admin/questions/YOUR_QUESTION_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📚 Related APIs

- **Quiz Management:** See `API_DOCUMENTATION.md`
- **Section Management:** `POST /api/admin/sections`
- **Student Quiz Flow:** See `API_DOCUMENTATION.md`

---

## 🐛 Common Errors & Solutions

1. **"Section is not part of this quiz"**
   - Solution: Check quiz sections and use correct sectionId

2. **"Correct option ID does not exist"**
   - Solution: Ensure correctOptionId matches one of the option IDs

3. **"Option IDs must be unique"**
   - Solution: Each option must have a unique ID (1, 2, 3, 4, etc.)

4. **"At least 2 options are required"**
   - Solution: Provide minimum 2 options

5. **"Quiz not found"**
   - Solution: Verify quizId is correct and quiz exists

