# Backend Folder Structure

```
backend/
├── src/
│   ├── auth/                          # Authentication Module
│   │   ├── dto/
│   │   │   ├── register.dto.ts
│   │   │   ├── login.dto.ts
│   │   │   └── refresh-token.dto.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   ├── strategies/
│   │   │   └── jwt.strategy.ts
│   │   ├── decorators/
│   │   │   ├── roles.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   └── current-user.decorator.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   │
│   ├── admin/                         # Admin Module
│   │   ├── dto/
│   │   │   ├── create-section.dto.ts
│   │   │   ├── create-quiz.dto.ts
│   │   │   └── create-question.dto.ts
│   │   ├── admin.controller.ts
│   │   ├── admin.service.ts
│   │   └── admin.module.ts
│   │
│   ├── student/                       # Student Module
│   │   ├── dto/
│   │   │   ├── save-answer.dto.ts
│   │   │   └── mark-review.dto.ts
│   │   ├── student.controller.ts
│   │   ├── student.service.ts
│   │   └── student.module.ts
│   │
│   ├── result/                        # Result Module
│   │   ├── result.controller.ts
│   │   ├── result.service.ts
│   │   └── result.module.ts
│   │
│   ├── database/                      # Database Schemas
│   │   ├── schemas/
│   │   │   ├── user.schema.ts
│   │   │   ├── quiz.schema.ts
│   │   │   ├── section.schema.ts
│   │   │   ├── question.schema.ts
│   │   │   ├── attempt.schema.ts
│   │   │   ├── attempt-answer.schema.ts
│   │   │   ├── quiz-log.schema.ts
│   │   │   └── bulk-upload-log.schema.ts
│   │   └── database.module.ts
│   │
│   ├── common/                        # Common Utilities
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   └── interceptors/
│   │       └── transform.interceptor.ts
│   │
│   ├── app.module.ts                  # Root Module
│   └── main.ts                        # Application Entry Point
│
├── uploads/                           # File Uploads Directory (auto-created)
├── dist/                              # Compiled Output (auto-generated)
├── node_modules/                      # Dependencies (auto-generated)
│
├── .env                               # Environment Variables (create from .env.example)
├── .eslintrc.js                       # ESLint Configuration
├── .gitignore                         # Git Ignore Rules
├── .prettierrc                        # Prettier Configuration
├── nest-cli.json                      # NestJS CLI Configuration
├── package.json                       # Dependencies & Scripts
├── tsconfig.json                      # TypeScript Configuration
├── README.md                          # Project Documentation
├── API_DOCUMENTATION.md               # API Endpoints Documentation
└── STRUCTURE.md                       # This File
```

## Key Features

### 🔐 Authentication & Authorization
- JWT-based authentication with access & refresh tokens
- Role-based access control (Admin/Student)
- Password hashing with bcrypt

### 📊 Database Schemas
- **User**: Authentication & user management
- **Quiz**: Quiz configuration
- **Section**: Quiz sections (Quant, Verbal, LR, etc.)
- **Question**: Questions with options
- **Attempt**: Student quiz attempts
- **AttemptAnswer**: Individual answers
- **QuizLog**: Activity logging (tab switches, warnings)
- **BulkUploadLog**: CSV upload tracking

### 🎯 Modules

1. **Auth Module**: Register, Login, Refresh, Logout
2. **Admin Module**: Create sections, quizzes, questions (single & bulk)
3. **Student Module**: Quiz flow, attempts, answers, timer
4. **Result Module**: Results, leaderboard, section-wise breakdown

### 🛡️ Security Features
- JWT authentication guards
- Role-based guards
- Input validation with class-validator
- Exception filters
- Response interceptors

### 📝 Best Practices
- Industry-level folder structure
- Separation of concerns (Controller → Service → Model)
- DTOs for validation
- TypeScript strict typing
- Error handling
- Code organization

