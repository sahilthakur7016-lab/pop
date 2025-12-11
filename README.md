# Quiz Application Backend

Advanced Quiz Application built with NestJS and MongoDB.

## Features

- 🔐 Authentication & Authorization (JWT)
- 👨‍🏫 Admin Panel (Create quizzes, sections, questions)
- 📝 Bulk Question Upload (CSV)
- 🎓 Student Quiz Flow
- ⏱️ Real-time Timer
- 📊 Results & Leaderboard
- 📝 Quiz Logging (Tab switch detection)

## Tech Stack

- **Framework**: NestJS
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (Access + Refresh Tokens)
- **Validation**: class-validator, class-transformer

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your MongoDB URI and JWT secrets
```

## Running the Application

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## API Endpoints

### Auth APIs
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user

### Admin APIs
- `POST /api/admin/sections` - Create section
- `GET /api/admin/sections` - Get all sections
- `POST /api/admin/quizzes` - Create quiz
- `GET /api/admin/quizzes/:quizId` - Get quiz details
- `PATCH /api/admin/quizzes/:quizId/publish` - Publish quiz
- `POST /api/admin/questions` - Create single question
- `POST /api/admin/questions/bulk` - Bulk upload questions (CSV)

### Student APIs
- `GET /api/student/quizzes` - Get available quizzes
- `POST /api/student/quizzes/:quizId/start` - Start quiz
- `GET /api/student/attempts/:attemptId/questions/:questionNo` - Get question
- `POST /api/student/attempts/:attemptId/answer` - Save answer
- `POST /api/student/attempts/:attemptId/review` - Mark for review
- `GET /api/student/attempts/:attemptId/remaining-time` - Get remaining time
- `POST /api/student/attempts/:attemptId/submit` - Submit quiz

### Result APIs
- `GET /api/student/attempts/:attemptId/result` - Get result
- `GET /api/leaderboard/:quizId` - Get leaderboard

## Project Structure

```
backend/
├── src/
│   ├── auth/           # Authentication module
│   ├── admin/          # Admin module
│   ├── student/        # Student module
│   ├── result/         # Result module
│   ├── database/       # Database schemas
│   └── main.ts         # Application entry point
├── uploads/            # File uploads directory
└── package.json
```

## Environment Variables

See `.env.example` for all required environment variables.

## License

MIT

