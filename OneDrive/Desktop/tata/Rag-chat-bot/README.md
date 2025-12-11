# 🚀 RAG Resume Chatbot - Advanced Next.js Project

A powerful, production-ready RAG (Retrieval Augmented Generation) chatbot built with Next.js 14, LangChain, Pinecone, and OpenAI. Ask questions about your resume, projects, skills, and achievements using advanced AI technology.

## ✨ Features

- **🎯 Advanced RAG Implementation** - Smart document chunking and retrieval
- **💬 Real-time Streaming Responses** - See answers as they're generated
- **🎨 Beautiful Modern UI** - Responsive design with Tailwind CSS
- **📊 Vector Database Integration** - Pinecone for efficient similarity search
- **🔄 Auto-indexing** - Easy document indexing with one click
- **📱 Mobile Responsive** - Works perfectly on all devices
- **🌙 Dark Mode Support** - Automatic theme switching
- **⚡ Fast & Optimized** - Built with Next.js 14 App Router

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI/ML**: LangChain, OpenAI
- **Vector DB**: Pinecone
- **Icons**: Lucide React

## 📋 Prerequisites

Before you begin, make sure you have:

1. **Node.js** 18+ installed
2. **npm** or **yarn** package manager
3. **OpenAI API Key** - Get from [OpenAI Platform](https://platform.openai.com/api-keys)
4. **Pinecone API Key** - Get from [Pinecone Console](https://app.pinecone.io/)
5. **Pinecone Index** - Create an index in Pinecone dashboard

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Pinecone Configuration
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX=resume-rag
PINECONE_ENVIRONMENT=us-east-1-aws

# Optional: Model Configuration
OPENAI_MODEL=gpt-4o-mini
EMBEDDING_MODEL=text-embedding-3-small
```

### Step 3: Set Up Pinecone Index

1. Go to [Pinecone Console](https://app.pinecone.io/)
2. Create a new index with these settings:
   - **Name**: `resume-rag` (or match your PINECONE_INDEX)
   - **Dimensions**: `1536` (for text-embedding-3-small) or `3072` (for text-embedding-3-large)
   - **Metric**: `cosine`
   - **Environment**: Match your PINECONE_ENVIRONMENT

### Step 4: Add Your Data Files

Place your resume data files in the `/data` folder:

```
/data
 ├── Resume.txt
 ├── Projects.txt
 ├── Skills.txt
 └── Achievements.txt
```

**Note**: The project comes with sample data files. Replace them with your own content.

### Step 5: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 6: Index Your Documents

1. Click the **"Index Data"** button in the header
2. Wait for the indexing to complete (you'll see a success message)
3. Start asking questions!

## 📁 Project Structure

```
rag-resume-bot/
├── app/
│   ├── api/
│   │   ├── index/route.ts      # Document indexing endpoint
│   │   ├── ask/route.ts         # RAG query endpoint
│   │   └── health/route.ts     # Health check endpoint
│   ├── globals.css              # Global styles
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Main chat interface
├── components/
│   ├── ChatInput.tsx            # Chat input component
│   ├── ChatMessage.tsx          # Message display component
│   ├── Header.tsx               # Header with indexing button
│   └── TypingIndicator.tsx     # Loading indicator
├── lib/
│   ├── embeddings.ts            # OpenAI embeddings setup
│   ├── index-data.ts            # Document indexing logic
│   ├── llm.ts                   # LLM configuration
│   ├── pinecone.ts              # Pinecone client setup
│   ├── rag-chain.ts             # RAG chain implementation
│   ├── text-splitter.ts         # Text chunking logic
│   └── utils.ts                 # Utility functions
├── data/
│   ├── Resume.txt               # Your resume data
│   ├── Projects.txt             # Project portfolio
│   ├── Skills.txt               # Technical skills
│   └── Achievements.txt         # Achievements & awards
├── .env.local.example           # Environment variables template
├── package.json                 # Dependencies
├── tailwind.config.js           # Tailwind configuration
└── README.md                    # This file
```

## 🎯 How It Works

1. **Document Indexing**: Your text files are split into chunks and converted to embeddings
2. **Vector Storage**: Embeddings are stored in Pinecone vector database
3. **Query Processing**: User questions are converted to embeddings
4. **Similarity Search**: Most relevant chunks are retrieved from Pinecone
5. **Response Generation**: LLM generates answers based on retrieved context

## 💡 Usage Examples

Ask questions like:

- "What skills are in my resume?"
- "What is my best project?"
- "In which tech am I strong?"
- "Tell me a summary of my experience?"
- "What are my achievements?"
- "Tell me about my projects"

## 🔧 Configuration

### Changing Models

Edit `.env.local`:

```env
OPENAI_MODEL=gpt-4o-mini          # LLM model
EMBEDDING_MODEL=text-embedding-3-small  # Embedding model
```

### Adjusting Chunk Size

Edit `lib/text-splitter.ts`:

```typescript
chunkSize: 1000,      // Increase for longer chunks
chunkOverlap: 200,    // Overlap between chunks
```

### Changing Top-K Results

Edit `lib/rag-chain.ts`:

```typescript
const similarChunks = await searchSimilarChunks(question, 5); // Change 5 to desired number
```

## 🐛 Troubleshooting

### Indexing Fails

- Check if Pinecone API key is correct
- Verify index name matches in `.env.local`
- Ensure index dimensions match embedding model (1536 for text-embedding-3-small)

### No Responses

- Verify OpenAI API key is set
- Check browser console for errors
- Ensure documents are indexed (click "Index Data" button)

### Slow Responses

- Use `gpt-4o-mini` for faster responses
- Reduce `topK` in similarity search
- Check Pinecone index performance

## 📝 API Endpoints

### `GET /api/index`
Index all documents in `/data` folder.

### `POST /api/ask`
Query the RAG system.

**Request:**
```json
{
  "question": "What are my skills?",
  "stream": true
}
```

**Response (streaming):**
```
data: {"token": "Your"}
data: {"token": " skills"}
...
data: [DONE]
```

### `GET /api/health`
Check system health and index status.

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

- Ensure Node.js 18+ is supported
- Set all environment variables
- Build command: `npm run build`
- Start command: `npm start`

## 📄 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📧 Support

If you encounter any issues or have questions, please open an issue on GitHub.

---

**Made with ❤️ using Next.js, LangChain, and OpenAI**

