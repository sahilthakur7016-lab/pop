# ⚡ Quick Start Guide

## 🎯 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Create `.env.local` File
Copy `.env.local.example` and add your keys:
```env
OPENAI_API_KEY=sk-your-key-here
PINECONE_API_KEY=your-key-here
PINECONE_INDEX=resume-rag
PINECONE_ENVIRONMENT=us-east-1-aws
```

### 3. Create Pinecone Index
- Go to https://app.pinecone.io/
- Create index: Name `resume-rag`, Dimensions `1536`, Metric `cosine`

### 4. Update Data Files
Replace files in `/data` folder with your resume information

### 5. Run & Index
```bash
npm run dev
```
- Open http://localhost:3000
- Click "Index Data" button
- Start chatting!

## 📋 What You Need

✅ **OpenAI API Key** - https://platform.openai.com/api-keys  
✅ **Pinecone Account** - https://app.pinecone.io/  
✅ **Your Resume Data** - 4 text files in `/data` folder

## 🚀 That's It!

Your advanced RAG chatbot is ready! 🎉

For detailed setup, see `SETUP_GUIDE.md`

