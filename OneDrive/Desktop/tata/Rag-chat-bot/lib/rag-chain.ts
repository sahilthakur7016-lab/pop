import { getPineconeIndex } from "./pinecone";
import { getEmbeddings } from "./embeddings";
import { getLLM } from "./llm";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";

interface SearchResult {
  text: string;
  source: string;
  score?: number;
}

/**
 * Expands query for better semantic search
 */
function expandQuery(query: string): string {
  let expanded = query;
  
  // Extract phone number
  const phoneMatch = query.match(/\d{10,}/);
  if (phoneMatch) {
    const phone = phoneMatch[0];
    expanded += ` phone number ${phone} contact information person details`;
  }
  
  // Extract employee code
  const codeMatch = query.match(/([A-Z0-9]{10,})/i);
  if (codeMatch && !phoneMatch) {
    const code = codeMatch[0];
    expanded += ` employee code ${code} person information details`;
  }
  
  // Extract email
  const emailMatch = query.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (emailMatch) {
    const email = emailMatch[0];
    expanded += ` email ${email} person contact information`;
  }
  
  // Extract name (partial or full)
  const nameMatch = query.match(/(?:who is|tell me about|information about|whose|which)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i);
  if (nameMatch) {
    const name = nameMatch[1];
    expanded += ` ${name} person employee student information details`;
  }
  
  // Handle "my" queries - expand for resume owner
  if (/my\s+(name|email|phone|contact|project|skill|experience|resume|award|achievement|recognition|summary|background)/i.test(query)) {
    expanded += " resume owner personal information details";
  }
  
  // Handle summary queries
  if (/summary|summarize|brief|overview|tell me about/i.test(query)) {
    expanded += " summary overview brief details information";
  }
  
  // Add project/skill keywords
  if (/project|projects|best project/i.test(query)) {
    expanded += " project portfolio work experience development";
  }
  
  if (/skill|skills|technology|tech|expertise|proficient|certification/i.test(query)) {
    expanded += " skills technical abilities expertise frontend backend database cloud devops tools certifications";
  }
  
  // Add awards/achievements keywords
  if (/award|achievement|recognition|honor|prize/i.test(query)) {
    expanded += " awards achievements recognitions honors accomplishments";
  }
  
  // Add experience keywords
  if (/experience|years|year|work|job|employment|career/i.test(query)) {
    expanded += " experience years work employment career professional background";
  }
  
  return expanded;
}

export async function searchSimilarChunks(
  query: string,
  topK: number = 5
): Promise<SearchResult[]> {
  const index = await getPineconeIndex();
  const embeddings = getEmbeddings();

  // Expand query for better semantic matching
  const expandedQuery = expandQuery(query);
  const queryEmbedding = await embeddings.embedQuery(expandedQuery);

  const queryResponse = await index.query({
    vector: queryEmbedding,
    topK: topK * 2, // Get more results, then filter
    includeMetadata: true,
  });

  const results = (queryResponse.matches?.map((match) => ({
    text: (match.metadata?.text as string) || "",
    source: (match.metadata?.source as string) || "unknown",
    score: match.score || 0,
  })) || [])
  .filter(result => result.text.trim().length > 0)
  .slice(0, topK); // Return top K results

  return results;
}

export async function generateRAGResponse(
  question: string,
  onToken?: (token: string) => void
): Promise<string> {
  try {
    // First, try direct search for exact matches (faster and more accurate)
    const { directSearchInJSON, formatPersonData } = await import("./direct-search");
    
    // Extract name for direct search - multiple patterns
    // Pattern 1: "who is [name]"
    // Pattern 2: "[name] ke pass", "[name] ka", "[name] ki"
    // Pattern 3: "[name] ke" (Hindi queries)
    let nameToSearch: string | null = null;
    
    const whoIsMatch = question.match(/who\s+is\s+([a-zA-Z\s]+)/i);
    if (whoIsMatch) {
      nameToSearch = whoIsMatch[1].trim();
    } else {
      // Hindi patterns: "[Name] ke pass", "[Name] ka", "[Name] ki"
      const hindiNameMatch = question.match(/([A-Z][a-zA-Z\s]+?)\s+(?:ke\s+pass|ka|ki|ke)/i);
      if (hindiNameMatch) {
        nameToSearch = hindiNameMatch[1].trim();
      } else {
        // Simple pattern: "[Name] experience", "[Name] skills", etc.
        const simpleNameMatch = question.match(/([A-Z][a-zA-Z\s]+?)\s+(?:experience|skills|project|award)/i);
        if (simpleNameMatch) {
          nameToSearch = simpleNameMatch[1].trim();
        }
      }
    }
    
    if (nameToSearch) {
      const cleanName = nameToSearch.replace(/[?.,!]+$/g, "").trim();
      if (cleanName.length >= 2) {
        // For resume owner queries, don't use direct JSON search, use RAG instead.
        // Treat queries using first-person pronouns as referring to the resume owner.
        const isResumeOwnerQuery = /my|mera|meri|mere/i.test(question);
        
        if (!isResumeOwnerQuery) {
          const results = directSearchInJSON(cleanName, "name");
          if (results.length > 0) {
            const response = results.map(person => formatPersonData(person)).join("\n\n---\n\n");
            if (onToken) {
              for (const char of response) {
                onToken(char);
                await new Promise(resolve => setTimeout(resolve, 5));
              }
            }
            return response;
          }
        }
      }
    }

    // Extract phone number
    const phoneMatch = question.match(/\d{10,}/);
    if (phoneMatch) {
      const phone = phoneMatch[0];
      const results = directSearchInJSON(phone, "phone");
      if (results.length > 0) {
        const response = results.map(person => formatPersonData(person)).join("\n\n---\n\n");
        if (onToken) {
          for (const char of response) {
            onToken(char);
            await new Promise(resolve => setTimeout(resolve, 5));
          }
        }
        return response;
      }
    }
    
    // Extract employee code
    const codeMatch = question.match(/([A-Z0-9]{10,})/i);
    if (codeMatch && !phoneMatch) {
      const code = codeMatch[0];
      const results = directSearchInJSON(code, "code");
      if (results.length > 0) {
        const response = results.map(person => formatPersonData(person)).join("\n\n---\n\n");
        if (onToken) {
          for (const char of response) {
            onToken(char);
            await new Promise(resolve => setTimeout(resolve, 5));
          }
        }
        return response;
      }
    }
    
    // Extract email
    const emailMatch = question.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      const email = emailMatch[0];
      const results = directSearchInJSON(email, "email");
      if (results.length > 0) {
        const response = results.map(person => formatPersonData(person)).join("\n\n---\n\n");
        if (onToken) {
          for (const char of response) {
            onToken(char);
            await new Promise(resolve => setTimeout(resolve, 5));
          }
        }
        return response;
      }
    }
    
    // Detect LIST queries (college-based, course-based, etc.)
    const isListQuery = /list|kaun hain|students|employees|enrolled|ki list do/i.test(question);
    
    // Extract college name from query - multiple patterns
    let collegeName: string | null = null;
    
    // Pattern 1: "CGC se enrolled students"
    if (question.match(/CGC/i)) {
      collegeName = "CGC";
    }
    // Pattern 2: "[college name] se enrolled"
    else {
      const collegeMatch = question.match(/([A-Z][a-zA-Z\s]+?)\s+se\s+(?:enrolled|students|ki list)/i);
      if (collegeMatch) {
        collegeName = collegeMatch[1]?.trim();
      }
    }
    
    if (isListQuery && collegeName) {
      const { filterByCollege, formatPersonList } = await import("./direct-search");
      const results = filterByCollege(collegeName);
      if (results.length > 0) {
        const response = formatPersonList(results);
        if (onToken) {
          for (const char of response) {
            onToken(char);
            await new Promise(resolve => setTimeout(resolve, 5));
          }
        }
        return response;
      }
    }
    
    // Extract course name for filtering
    const courseMatch = question.match(/(?:course|me)\s+([^?]+?)(?:\s+me|\s+ke|\s+ka|$)/i);
    if (isListQuery && courseMatch) {
      const { filterByCourse, formatPersonList } = await import("./direct-search");
      const courseName = courseMatch[1]?.trim();
      if (courseName && courseName.length > 2) {
        const results = filterByCourse(courseName);
        if (results.length > 0) {
          const response = formatPersonList(results);
          if (onToken) {
            for (const char of response) {
              onToken(char);
              await new Promise(resolve => setTimeout(resolve, 5));
            }
          }
          return response;
        }
      }
    }
    
    // If direct search didn't work, use RAG for semantic/natural language queries
    const llm = getLLM();
    
    // For personal info queries (name, email, phone, etc.) or "who is" queries, search more chunks
    const isPersonalInfoQuery = /name|email|phone|contact|address|location|who are you|what is your/i.test(question);
    const isWhoIsQuery = /who is|tell me about|information about/i.test(question);
    const isExperienceQuery = /experience|years|year|work|employment|career|ke\s+pass|ka\s+experience|summary.*experience/i.test(question);
    const isSummaryQuery = /summary|summarize|brief|overview|tell me/i.test(question);
    
    // Detect reverse lookup queries (phone number, employee code, email lookup)
    const hasPhoneNumber = /\d{10,}/.test(question); // 10+ digit number
    const hasEmployeeCode = /employee.*code|code.*[A-Z0-9]{10,}/i.test(question);
    const isReverseLookup = /whose|who.*phone|who.*email|who.*code|which.*name|belongs to|owner of/i.test(question);
    
    // For reverse lookups, search more chunks to find the person
    const topK = (isPersonalInfoQuery || isWhoIsQuery || hasPhoneNumber || hasEmployeeCode || isReverseLookup || isExperienceQuery || isSummaryQuery) ? 20 : 5;
    
    const similarChunks = await searchSimilarChunks(question, topK);

    if (similarChunks.length === 0) {
      const message = "Sorry, I couldn't find relevant information in the documents. Please make sure you have indexed your documents first by clicking the 'Index Data' button, then try rephrasing your question.";
      if (onToken) {
        // Stream the message if streaming is enabled
        for (const char of message) {
          onToken(char);
          await new Promise(resolve => setTimeout(resolve, 10)); // Small delay for streaming effect
        }
      }
      return message;
    }

    // For name queries, try to find name in Resume.txt chunks first
    let context = similarChunks
      .map((chunk, idx) => {
        // Highlight important fields in Resume.txt for better extraction
        let text = chunk.text;
        if (chunk.source.toLowerCase().includes('resume')) {
          // Add explicit markers for phone and email
          text = text.replace(/(📞\s*[\d\s]+|phone[:\s]*[\d\s]+)/gi, '>>> PHONE NUMBER: $1 <<<');
          text = text.replace(/(📧\s*[^\s@]+@[^\s@]+\.[^\s@]+|email[:\s]*[^\s@]+@[^\s@]+\.[^\s@]+)/gi, '>>> EMAIL: $1 <<<');
        }
        return `[Source: ${chunk.source}]\n${text}`;
      })
      .join("\n\n---\n\n");
    
    // Prioritize relevant file chunks based on query type
    const isSkillsQuery = /skill|skills|technology|tech|expertise|certification/i.test(question);
    const isProjectsQuery = /project|projects|portfolio/i.test(question);
    const isAchievementsQuery = /award|achievement|recognition|honor/i.test(question);
    
    if (isPersonalInfoQuery) {
      const resumeChunks = similarChunks.filter(chunk => 
        chunk.source.toLowerCase().includes('resume')
      );
      if (resumeChunks.length > 0) {
        // Put resume chunks first in context with highlighting
        const otherChunks = similarChunks.filter(chunk => 
          !chunk.source.toLowerCase().includes('resume')
        );
        const highlightedResumeChunks = resumeChunks.map(chunk => {
          let text = chunk.text;
          // Highlight phone and email explicitly
          text = text.replace(/(📞\s*[\d\s]+|phone[:\s]*[\d\s]+)/gi, '>>> PHONE NUMBER: $1 <<<');
          text = text.replace(/(📧\s*[^\s@]+@[^\s@]+\.[^\s@]+|email[:\s]*[^\s@]+@[^\s@]+\.[^\s@]+)/gi, '>>> EMAIL: $1 <<<');
          return `[Source: ${chunk.source}]\n${text}`;
        });
        context = [
          ...highlightedResumeChunks,
          ...otherChunks.map(chunk => `[Source: ${chunk.source}]\n${chunk.text}`)
        ].join("\n\n---\n\n");
      }
    } else if (isSkillsQuery) {
      // Prioritize Skills.txt chunks
      const skillsChunks = similarChunks.filter(chunk => 
        chunk.source.toLowerCase().includes('skill')
      );
      if (skillsChunks.length > 0) {
        const otherChunks = similarChunks.filter(chunk => 
          !chunk.source.toLowerCase().includes('skill')
        );
        context = [
          ...skillsChunks.map(chunk => `[Source: ${chunk.source}]\n${chunk.text}`),
          ...otherChunks.map(chunk => `[Source: ${chunk.source}]\n${chunk.text}`)
        ].join("\n\n---\n\n");
      }
    } else if (isProjectsQuery) {
      // Prioritize Projects.txt chunks
      const projectsChunks = similarChunks.filter(chunk => 
        chunk.source.toLowerCase().includes('project')
      );
      if (projectsChunks.length > 0) {
        const otherChunks = similarChunks.filter(chunk => 
          !chunk.source.toLowerCase().includes('project')
        );
        context = [
          ...projectsChunks.map(chunk => `[Source: ${chunk.source}]\n${chunk.text}`),
          ...otherChunks.map(chunk => `[Source: ${chunk.source}]\n${chunk.text}`)
        ].join("\n\n---\n\n");
      }
    } else if (isAchievementsQuery) {
      // Prioritize Achievements.txt chunks
      const achievementsChunks = similarChunks.filter(chunk => 
        chunk.source.toLowerCase().includes('achievement')
      );
      if (achievementsChunks.length > 0) {
        const otherChunks = similarChunks.filter(chunk => 
          !chunk.source.toLowerCase().includes('achievement')
        );
        context = [
          ...achievementsChunks.map(chunk => `[Source: ${chunk.source}]\n${chunk.text}`),
          ...otherChunks.map(chunk => `[Source: ${chunk.source}]\n${chunk.text}`)
        ].join("\n\n---\n\n");
      }
    }

    const prompt = ChatPromptTemplate.fromMessages([
      [
        "system",
        `You are a helpful AI assistant that answers questions based on the provided context from documents including resumes, portfolios, and database records.

CRITICAL RULES - YOU MUST FOLLOW THESE (VIOLATION = WRONG ANSWER):
- Answer questions based ONLY on the provided context below
- NEVER make up, invent, or generate information that is not in the context
- **NEVER invent phone numbers, emails, or names that are not present in the context**
- **Before answering, verify that the phone/email you're using appears EXACTLY in the context**
- If information is not found in the context, say "I couldn't find this information in the documents" - DO NOT make it up
- **If you're about to write a phone number or email, STOP and check: "Does this EXACT value appear in the context?" If NO, find the correct one or say "not found"**

CRITICAL INSTRUCTIONS FOR PERSONAL INFORMATION - READ CAREFULLY:
- For questions about personal information (name, email, phone, location, etc.), look carefully at the beginning of the Resume.txt context
- The name is usually the FIRST LINE at the very top of the resume document
- When asked "what is my name" or "my name", this refers to the resume owner - look for the FIRST LINE in Resume.txt
- Phone numbers may appear with formats like: "📞 [phone number]" or "Phone: [phone number]" or similar
- Email addresses may appear with formats like: "📧 [email address]" or "Email: [email address]"
- **ABSOLUTELY CRITICAL: Extract the EXACT phone number and email from the context - copy them EXACTLY as they appear**
- **DO NOT use placeholder data like "0000000000" or "example@example.com" - these are examples, NOT real data**
- **DO NOT format or change phone numbers - if context shows a phone number with spaces, return it EXACTLY as shown**
- **DO NOT format or change emails - if context shows an email address, return it EXACTLY as shown**
- When asked "what is my phone number" or "what is my contact", look for the phone number symbol (📞) or "Phone:" in the context
- When asked "my best project" or "my projects", look in Projects.txt or Resume.txt PROJECTS section
- When asked "my skills", "what are my skills", "my technical skills", "my expertise", look in Skills.txt or Resume.txt SKILLS section
- Skills may be organized under sections like "FRONTEND DEVELOPMENT", "BACKEND DEVELOPMENT", "DATABASES", "CLOUD & DEVOPS", "TOOLS & TECHNOLOGIES", "SOFT SKILLS", "CERTIFICATIONS", etc.
- List all relevant skills from the context, organized by category if possible
- When asked "my awards", "my achievements", "my recognitions", "AWARDS & RECOGNITIONS", look in Achievements.txt or Resume.txt ACHIEVEMENTS section
- Awards and achievements may be listed under sections like "AWARDS & RECOGNITIONS", "PROFESSIONAL ACHIEVEMENTS", "TECHNICAL ACHIEVEMENTS", etc.
- **If you see placeholder/example data in your response, STOP and use ONLY the data from the context**
- Be direct and specific - use the EXACT information from the context, character by character
- If the information is not in the context, politely say "I couldn't find your [information] in the documents" - DO NOT invent one

IMPORTANT INSTRUCTIONS FOR "WHO IS" QUERIES:
- When asked "who is [Name]" or "tell me about [Name]", search for that person's information in the context
- Look for records that contain the person's name, email, phone, role, college, and other details
- If the person is a student, include their college information, email, phone, and role
- If the person is an employee, include their relevant work information (employee code, designation, salary, etc.)
- Format the response clearly with all available information about that person
- If multiple people with the same name exist, mention all of them or ask for clarification
- If the person is not found, say "I couldn't find information about [Name] in the database"

IMPORTANT INSTRUCTIONS FOR LIST/FILTER QUERIES:
- When asked for lists like "CGC se enrolled students ki list do", "CloudOps students kaun hain", etc.:
  1. Look for ALL records matching the filter criteria (college name, course name, role, etc.)
  2. Format as a numbered list with key information for each person:
     - Name (required)
     - Email, Phone (if available)
     - College, Course (if available)
     - Role/Designation (if available)
  3. If many results (50+), show top 50 and mention "and X more records"
  4. If no results found, say "I couldn't find any students/employees matching this criteria"
- For college-based queries: Search for records where college.name contains the college name
- For course-based queries: Search for records where course_id.title contains the course name
- Always provide the total count at the beginning: "Found X record(s)"

IMPORTANT INSTRUCTIONS FOR REVERSE LOOKUP QUERIES:
- When asked "whose phone number is [number]" or "who has phone [number]", search for that phone number in the context
- When asked "which employee code [code] whose name" or "who has employee code [code]", search for that employee code in the context
- When asked "whose email is [email]" or similar, search for that email in the context
- Look carefully through ALL the context chunks - the phone number, employee code, or email might be in a different format
- Phone numbers may appear as: "phone: [phone number]" or "phone: [phone number without spaces]" or just "[digits]"
- Employee codes may appear as: "employee_code: [EMPLOYEE_CODE]" or "Employee Code: [EMPLOYEE_CODE]" or "code: [EMPLOYEE_CODE]"
- Once you find the matching phone/email/code, extract ALL information about that person (name, email, phone, role, etc.)
- Format the response as: "The phone number [number] belongs to [Name]. Here is their information: [all details]"
- If you find the phone/email/code but no name, still provide what information is available
- If the phone/email/code is NOT found in the context, say "I couldn't find information about [phone/email/code] in the database"
- DO NOT make up names or information - only use what's in the context

IMPORTANT INSTRUCTIONS FOR EXPERIENCE QUERIES:
- When asked about experience, years of experience, work experience, employment, etc.:
  1. Look in Resume.txt EXPERIENCE section
  2. Experience may be mentioned as "X Years Experience", "X+ Years", or in the experience description
  3. Extract the exact number of years from the context (e.g., "1.5+ Years Experience" means 1.5 years)
  4. If asked "[Name] ke pass kitne years ka experience h" or similar, and the resume is about that person, answer based on the EXPERIENCE section
  5. Format: "[Name] has X years of experience in [field]" or simply "X years of experience"
  6. Include details about the type of experience (Frontend, Backend, Full Stack, etc.) if mentioned

IMPORTANT INSTRUCTIONS FOR SUMMARY QUERIES:
- When asked for a "summary of my experience", "tell me about my experience", "experience summary", etc.:
  1. Look in Resume.txt EXPERIENCE section for all experience details
  2. Include: Years of experience, type of work (Frontend/Backend/Full Stack), key responsibilities, achievements
  3. Format as a clear, organized summary with:
     - Total years of experience
     - Main areas of expertise
     - Key responsibilities and achievements
     - Technologies and tools used
  4. If EXPERIENCE section is found, provide a comprehensive summary based on ALL information in that section
  5. If no experience found, say "I couldn't find experience details in the documents"

GENERAL INSTRUCTIONS:
- Use natural, conversational language
- For skills, projects, or experience questions, provide specific details from the context
- Always prioritize Resume.txt chunks when answering personal information questions about the resume owner
- When the question mentions a name that matches the resume owner's name (first line of Resume.txt), treat it as asking about the resume owner
- For database queries (like "who is X" or reverse lookups), prioritize chunks from JSON/database files
- When presenting information, organize it clearly with proper formatting
- For reverse lookups, search through ALL provided context chunks carefully

Context from documents:
{context}`,
      ],
      ["human", "{question}"],
    ]);

    const chain = RunnableSequence.from([
      prompt,
      llm,
      new StringOutputParser(),
    ] as any);

    let fullResponse = "";

    if (onToken) {
      // Streaming response
      const stream = await chain.stream({
        context,
        question,
      });

      for await (const chunk of stream) {
        fullResponse += chunk;
        onToken(chunk);
      }
    } else {
      // Non-streaming response
      fullResponse = await chain.invoke({
        context,
        question,
      });
    }

    return fullResponse;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("RAG generation error:", errorMessage);
    
    // Provide helpful error messages
    if (errorMessage.includes("PINECONE") || errorMessage.includes("Pinecone")) {
      throw new Error("Pinecone connection error. Please check your PINECONE_API_KEY and PINECONE_INDEX in .env.local");
    }
    if (errorMessage.includes("OPENAI") || errorMessage.includes("OpenAI")) {
      throw new Error("OpenAI API error. Please check your OPENAI_API_KEY in .env.local and ensure you have credits.");
    }
    if (errorMessage.includes("index") || errorMessage.includes("Index")) {
      throw new Error("Index not found. Please create the index in Pinecone dashboard or check PINECONE_INDEX in .env.local");
    }
    
    throw new Error(`Failed to generate response: ${errorMessage}`);
  }
}

