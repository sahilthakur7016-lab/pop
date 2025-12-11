# 🎯 Complete Setup Guide - Step by Step

## 📦 What You Need to Provide

### 1. **OpenAI API Key** 🔑
- Go to: https://platform.openai.com/api-keys
- Sign up or log in
- Click "Create new secret key"
- Copy the key (starts with `sk-...`)
- **Cost**: Pay-as-you-go, ~$0.10 per 1M tokens

### 2. **Pinecone Account & API Key** 🌲
- Go to: https://app.pinecone.io/
- Sign up for free account
- Go to API Keys section
- Copy your API key
- **Cost**: Free tier available (100K vectors)

### 3. **Create Pinecone Index** 📊
1. In Pinecone dashboard, click "Create Index"
2. Settings:
   - **Name**: `resume-rag` (or any name you prefer)
   - **Dimensions**: `1536` (for text-embedding-3-small)
   - **Metric**: `cosine`
   - **Environment**: Choose closest to you (e.g., `us-east-1-aws`)
3. Click "Create Index"
4. Wait 1-2 minutes for index to be ready

### 4. **Your Resume Data Files** 📄

You need to create 4 text files in the `/data` folder:

#### `data/Resume.txt`
Your complete resume in plain text format:
- Personal information
- Professional summary
- Work experience
- Education
- Contact details

#### `data/Projects.txt`
Details about your projects:
- Project names and descriptions
- Technologies used
- Your role and contributions
- Key achievements
- Impact/results

#### `data/Skills.txt`
Your technical and soft skills:
- Programming languages
- Frameworks and libraries
- Tools and technologies
- Certifications
- Soft skills

#### `data/Achievements.txt`
Your achievements and recognitions:
- Awards and honors
- Certifications
- Publications
- Speaking engagements
- Open source contributions

**Note**: Sample files are already included. Replace them with your own data.

## 🚀 Installation Steps

### Step 1: Install Node.js
- Download from: https://nodejs.org/
- Install version 18 or higher
- Verify: `node --version`

### Step 2: Clone/Download Project
```bash
# If using git
git clone <your-repo-url>
cd rag-resume-bot

# Or extract the downloaded folder
```

### Step 3: Install Dependencies
```bash
npm install
```

This will install all required packages (takes 2-3 minutes).

### Step 4: Create Environment File
1. Copy `.env.local.example` to `.env.local`
2. Open `.env.local` in a text editor
3. Fill in your API keys:

```env
OPENAI_API_KEY=sk-your-actual-openai-key-here
PINECONE_API_KEY=your-actual-pinecone-key-here
PINECONE_INDEX=resume-rag
PINECONE_ENVIRONMENT=us-east-1-aws
```

**Important**: 
- Don't commit `.env.local` to git (it's in .gitignore)
- Replace all placeholder values with your actual keys

### Step 5: Update Your Data Files
1. Open the `/data` folder
2. Replace sample files with your own content:
   - Edit `Resume.txt` with your resume
   - Edit `Projects.txt` with your projects
   - Edit `Skills.txt` with your skills
   - Edit `Achievements.txt` with your achievements

### Step 6: Start Development Server
```bash
npm run dev
```

You should see:
```
✓ Ready in 2.5s
○ Local: http://localhost:3000
```

### Step 7: Index Your Documents
1. Open browser: http://localhost:3000
2. Click the **"Index Data"** button in the header
3. Wait for success message (shows files processed and chunks created)
4. You're ready to chat!

## ✅ Verification Checklist

- [ ] Node.js 18+ installed
- [ ] Dependencies installed (`npm install` completed)
- [ ] `.env.local` file created with all keys
- [ ] Pinecone index created with correct dimensions (1536)
- [ ] Data files updated with your information
- [ ] Development server running (`npm run dev`)
- [ ] Documents indexed successfully
- [ ] Can ask questions and get responses

## 🎯 First Test

Try asking:
- "What are my skills?"
- "Tell me about my projects"
- "What is my experience?"

If you get proper responses, everything is working! 🎉

## 💰 Cost Estimation

### OpenAI Costs (Approximate)
- **Embeddings**: ~$0.02 per 1M tokens
- **GPT-4o-mini**: ~$0.15 per 1M input tokens, ~$0.60 per 1M output tokens
- **Typical usage**: $5-20/month for personal use

### Pinecone Costs
- **Free tier**: 100K vectors, 1 index
- **Paid**: Starts at $70/month for 1M vectors

**Total estimated cost**: $5-25/month for personal use

## 🐛 Common Issues & Solutions

### Issue: "PINECONE_API_KEY is not set"
**Solution**: Check `.env.local` file exists and has correct key

### Issue: "Index not found"
**Solution**: 
- Verify index name in `.env.local` matches Pinecone dashboard
- Ensure index is created and ready (green status)

### Issue: "OpenAI API error"
**Solution**:
- Check API key is correct
- Verify you have credits in OpenAI account
- Check rate limits

### Issue: "No responses from chatbot"
**Solution**:
- Make sure documents are indexed (click "Index Data")
- Check browser console for errors
- Verify all environment variables are set

### Issue: Slow indexing
**Solution**:
- This is normal for large files
- Wait for completion message
- Check Pinecone dashboard for index status

## 📞 Need Help?

1. Check the main `README.md` for detailed documentation
2. Review error messages in browser console (F12)
3. Verify all environment variables are correct
4. Ensure Pinecone index is active and ready

---

**Happy Coding! 🚀**

