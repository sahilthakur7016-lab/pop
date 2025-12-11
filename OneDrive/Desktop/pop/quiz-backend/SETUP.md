# Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## Installation Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/quiz-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=7d

# Stripe Payment Configuration
# Get your Stripe keys from: https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
QUIZ_ATTEMPT_PRICE_CENTS=500
STRIPE_CURRENCY=usd
FRONTEND_URL=http://localhost:3001

# OpenAI Configuration (Optional - for AI question generation)
OPENAI_API_KEY=your_openai_api_key_here
```

**Important:** 
- Change the JWT secrets in production!
- Add your Stripe API keys for payment functionality
- First quiz attempt is FREE, subsequent attempts require payment

### 3. Start MongoDB

**Local MongoDB:**
```bash
# Make sure MongoDB is running
mongod
```

**MongoDB Atlas:**
- Use your MongoDB Atlas connection string in `MONGODB_URI`

### 4. Run the Application

```bash
# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The server will start on `http://localhost:3000`

## Testing the API

### 1. Register an Admin User

```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "123456",
  "role": "admin"
}
```

### 2. Login

```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "123456"
}
```

Copy the `accessToken` from the response.

### 3. Create a Section

```bash
POST http://localhost:3000/api/admin/sections
Authorization: Bearer <your-access-token>
Content-Type: application/json

{
  "name": "Quant",
  "description": "Quantitative Aptitude"
}
```

### 4. Create a Quiz

```bash
POST http://localhost:3000/api/admin/quizzes
Authorization: Bearer <your-access-token>
Content-Type: application/json

{
  "title": "CAT Mock Test 1",
  "description": "Full-length mock test",
  "duration": 180,
  "totalMarks": 300,
  "startTime": "2025-01-01T10:00:00Z",
  "endTime": "2025-12-31T23:59:59Z",
  "sections": ["quant"]
}
```

**Note:** Copy the `_id` from the response - you'll need it to add questions.

### 5. Publish the Quiz (Optional)

```bash
PATCH http://localhost:3000/api/admin/quizzes/<quiz-id>/publish
Authorization: Bearer <your-access-token>
```

### 6. Add Questions to a Section

After creating a quiz, you need to add questions to each section. Here's how to add a question to the "quant" section:

```bash
POST http://localhost:3000/api/admin/questions
Authorization: Bearer <your-access-token>
Content-Type: application/json

{
  "quizId": "<quiz-id-from-step-4>",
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
  "type": "mcq"
}
```

**Example: Adding a Verbal Question**

```bash
POST http://localhost:3000/api/admin/questions
Authorization: Bearer <your-access-token>
Content-Type: application/json

{
  "quizId": "<quiz-id>",
  "sectionId": "verbal",
  "questionText": "Choose the synonym of 'Benevolent':",
  "options": [
    {"id": 1, "text": "Cruel"},
    {"id": 2, "text": "Kind"},
    {"id": 3, "text": "Strict"},
    {"id": 4, "text": "Harsh"}
  ],
  "correctOptionId": 2,
  "marks": 3,
  "negativeMarks": -1,
  "difficulty": "easy",
  "type": "mcq"
}
```

**Important Notes:**
- `sectionId` must match one of the sections in the quiz (e.g., "quant", "verbal", "lr", "di")
- `options` array must have at least 2 options
- `correctOptionId` must match the `id` of one of the options
- `marks` is the positive marks for correct answer
- `negativeMarks` is the negative marks for wrong answer (usually negative number)

### 7. Bulk Upload Questions (Alternative Method)

You can also upload multiple questions at once using a CSV file:

```bash
POST http://localhost:3000/api/admin/questions/bulk
Authorization: Bearer <your-access-token>
Content-Type: multipart/form-data

Form Data:
- file: <your-questions.csv>
- quizId: <quiz-id>
```

**CSV Format:**
```csv
sectionId,questionText,option1,option2,option3,option4,correctOption,marks,negativeMarks,difficulty,type
quant,What is 5+7?,10,12,14,None,2,3,-1,easy,mcq
verbal,What is the synonym of Happy?,Sad,Joyful,Angry,Tired,2,3,-1,medium,mcq
```

### 8. Quick Seed Script (Recommended for Testing)

Instead of manually adding questions, you can use the seed script to add sample questions to all quizzes:

```bash
cd backend
npm run seed:questions
```

This will add 5 questions to each section of all published quizzes.

## Project Structure

See `STRUCTURE.md` for detailed folder structure.

## API Documentation

See `API_DOCUMENTATION.md` for complete API reference.

## Common Issues

### MongoDB Connection Error
- Make sure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify MongoDB port (default: 27017)

### Port Already in Use
- Change `PORT` in `.env`
- Or kill the process using port 3000

### Module Not Found
- Run `npm install` again
- Delete `node_modules` and `package-lock.json`, then `npm install`

## Development Tips

1. **Hot Reload**: Use `npm run start:dev` for automatic reloading
2. **Linting**: Run `npm run lint` to check code quality
3. **Formatting**: Run `npm run format` to format code
4. **Build**: Run `npm run build` to compile TypeScript

## Stripe Payment Setup

### 1. Get Stripe API Keys

1. Sign up at https://stripe.com
2. Go to Dashboard → Developers → API keys
3. Copy your **Secret key** (starts with `sk_test_` for testing)
4. Add it to `.env` as `STRIPE_SECRET_KEY`

### 2. Set Up Webhook

1. Go to Dashboard → Developers → Webhooks
2. Click "Add endpoint"
3. Set endpoint URL: `https://your-domain.com/api/payment/webhook`
4. Select events: `checkout.session.completed`, `payment_intent.succeeded`, `payment_intent.payment_failed`
5. Copy the **Signing secret** (starts with `whsec_`)
6. Add it to `.env` as `STRIPE_WEBHOOK_SECRET`

### 3. Configure Payment Settings

- `QUIZ_ATTEMPT_PRICE_CENTS`: Price per attempt in cents (500 = $5.00)
- `STRIPE_CURRENCY`: Currency code (usd, inr, etc.)
- `FRONTEND_URL`: Your frontend URL for redirects

### 4. Payment Flow

- **First attempt**: FREE (no payment required)
- **Subsequent attempts**: Payment required via Stripe
- Payment is verified via webhook before allowing quiz start

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use strong JWT secrets
3. Use MongoDB Atlas or secure MongoDB instance
4. Enable HTTPS
5. Set up proper CORS origins
6. Use environment-specific configurations
7. Use Stripe **Live keys** (starts with `sk_live_`) in production
8. Update webhook endpoint to production URL

