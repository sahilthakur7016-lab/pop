import fs from "fs";
import path from "path";
import { getPineconeIndex } from "./pinecone";
import { getEmbeddings } from "./embeddings";
import { getTextSplitter } from "./text-splitter";

interface IndexResult {
  success: boolean;
  filesProcessed: number;
  totalChunks: number;
  errors?: string[];
}

/**
 * Converts JSON data to readable text format for RAG
 */
function jsonToText(jsonData: any, depth: number = 0): string {
  if (jsonData === null || jsonData === undefined) {
    return "";
  }

  if (typeof jsonData === "string") {
    return jsonData;
  }

  if (typeof jsonData === "number" || typeof jsonData === "boolean") {
    return String(jsonData);
  }

  if (Array.isArray(jsonData)) {
    return jsonData
      .map((item, idx) => {
        const itemText = jsonToText(item, depth + 1);
        return itemText ? `Item ${idx + 1}: ${itemText}` : "";
      })
      .filter(Boolean)
      .join("\n");
  }

  if (typeof jsonData === "object") {
    const lines: string[] = [];
    
    // Prioritize important fields like name, email, phone at the top
    const priorityFields = ["name", "email", "phone", "roles", "college", "id", "employee_code", "code"];
    const priorityKeys: string[] = [];
    const otherKeys: string[] = [];
    
    // Separate priority and other fields
    for (const key of Object.keys(jsonData)) {
      // Skip sensitive or unnecessary fields
      if (key === "password" || key === "token" || key === "__v" || key === "_id") {
        continue;
      }
      
      if (priorityFields.includes(key.toLowerCase())) {
        priorityKeys.push(key);
      } else {
        otherKeys.push(key);
      }
    }
    
    // Process priority fields first
    for (const key of priorityKeys) {
      const value = jsonData[key];
      const valueText = jsonToText(value, depth + 1);
      if (valueText) {
        if (typeof value === "object" && value !== null && !Array.isArray(value)) {
          lines.push(`${key}:`);
          lines.push(valueText.split("\n").map(line => `  ${line}`).join("\n"));
        } else {
          lines.push(`${key}: ${valueText}`);
        }
      }
    }
    
    // Process other fields
    for (const key of otherKeys) {
      const value = jsonData[key];
      const valueText = jsonToText(value, depth + 1);
      if (valueText) {
        if (typeof value === "object" && value !== null && !Array.isArray(value)) {
          lines.push(`${key}:`);
          lines.push(valueText.split("\n").map(line => `  ${line}`).join("\n"));
        } else {
          lines.push(`${key}: ${valueText}`);
        }
      }
    }
    
    return lines.join("\n");
  }

  return String(jsonData);
}

/**
 * Creates person-level chunks from JSON data for better semantic search
 */
function createPersonChunks(data: any, endpoint: string): string[] {
  const chunks: string[] = [];
  
  // Extract all items from data (could be array or object with items)
  let items: any[] = [];
  
  if (Array.isArray(data)) {
    items = data;
  } else if (data.items && Array.isArray(data.items)) {
    items = data.items;
  } else if (typeof data === "object") {
    // Check if it's a single record or has nested records
    if (data.name || data.email || data.phone) {
      items = [data]; // Single person record
    } else {
      // Try to find arrays of records
      for (const value of Object.values(data)) {
        if (Array.isArray(value) && value.length > 0 && value[0]?.name) {
          items = value;
          break;
        }
      }
    }
  }
  
  // Create individual chunks for each person/record
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    
    // Skip if it doesn't look like a person record
    if (!item.name && !item.email && !item.phone && !item.employee_code) continue;
    
    let personText = "";
    
    // Add all searchable fields prominently
    if (item.name) personText += `Name: ${item.name}\n`;
    if (item.email) personText += `Email: ${item.email}\n`;
    if (item.phone) personText += `Phone: ${item.phone}\nPhone Number: ${item.phone}\n`;
    if (item.employee_code) personText += `Employee Code: ${item.employee_code}\nCode: ${item.employee_code}\n`;
    if (item.roles) personText += `Role: ${item.roles}\n`;
    if (item.id) personText += `ID: ${item.id}\n`;
    
    // Add college information
    if (item.college) {
      if (typeof item.college === "object" && item.college.name) {
        personText += `College: ${item.college.name}\n`;
        if (item.college.address) personText += `College Address: ${item.college.address}\n`;
      } else {
        personText += `College: ${item.college}\n`;
      }
    }
    
    // Add course and fees information
    if (item.course_id) {
      if (typeof item.course_id === "object") {
        if (item.course_id.title) personText += `Course: ${item.course_id.title}\n`;
        if (item.course_id.total_fees !== undefined) {
          personText += `Total Fees: ${item.course_id.total_fees}\nFees: ${item.course_id.total_fees}\n`;
        }
      }
    }
    
    // Add employee-specific fields
    if (item.designation) personText += `Designation: ${item.designation}\n`;
    if (item.salary !== undefined) personText += `Salary: ${item.salary}\n`;
    if (item.marriage_status) personText += `Marriage Status: ${item.marriage_status}\n`;
    if (item.father_name) personText += `Father's Name: ${item.father_name}\n`;
    if (item.mother_name) personText += `Mother's Name: ${item.mother_name}\n`;
    
    // Add other relevant fields
    const otherFields = ["status", "is_activated", "created_at", "updated_at", "reference_id"];
    for (const field of otherFields) {
      if (item[field] !== undefined && item[field] !== null && item[field] !== "") {
        personText += `${field}: ${item[field]}\n`;
      }
    }
    
    const trimmedText = personText.trim();
    if (trimmedText && trimmedText.length > 0) {
      chunks.push(trimmedText);
    }
  }
  
  // Filter out any empty or invalid chunks before returning
  return chunks.filter(chunk => chunk && typeof chunk === "string" && chunk.trim().length > 0);
}

/**
 * Processes JSON file and converts it to readable text with person-level chunks
 */
function processJsonFile(filePath: string): { text: string; personChunks: string[] } {
  try {
    const jsonContent = fs.readFileSync(filePath, "utf-8");
    const jsonData = JSON.parse(jsonContent);
    
    // Convert JSON to readable text
    let text = "";
    const personChunks: string[] = [];
    
    // If it's an object with API endpoints as keys
    if (typeof jsonData === "object" && !Array.isArray(jsonData)) {
      for (const [endpoint, response] of Object.entries(jsonData)) {
        text += `\n\n=== API Endpoint: ${endpoint} ===\n`;
        
        if (typeof response === "object" && response !== null) {
          const resp = response as any;
          
          // Add status information
          if (resp.statusCode) {
            text += `Status Code: ${resp.statusCode}\n`;
          }
          if (resp.isSuccess !== undefined) {
            text += `Success: ${resp.isSuccess}\n`;
          }
          if (resp.message) {
            text += `Message: ${resp.message}\n`;
          }
          
          // Add data content
          if (resp.data) {
            // Create person-level chunks for better search
            try {
              const chunks = createPersonChunks(resp.data, endpoint);
              if (chunks && chunks.length > 0) {
                personChunks.push(...chunks);
              }
            } catch (error) {
              console.warn(`Warning: Could not create person chunks for ${endpoint}:`, error);
              // Continue without person chunks for this endpoint
            }
            
            text += `\nData:\n${jsonToText(resp.data)}\n`;
          } else {
            // If no data field, convert the whole response
            try {
              const chunks = createPersonChunks(resp, endpoint);
              if (chunks && chunks.length > 0) {
                personChunks.push(...chunks);
              }
            } catch (error) {
              console.warn(`Warning: Could not create person chunks for ${endpoint}:`, error);
              // Continue without person chunks for this endpoint
            }
            text += `\n${jsonToText(resp)}\n`;
          }
        } else {
          text += `${jsonToText(response)}\n`;
        }
      }
    } else {
      // Handle array or other JSON structures
      const chunks = createPersonChunks(jsonData, "");
      personChunks.push(...chunks);
      text = jsonToText(jsonData);
    }
    
    return { text, personChunks };
  } catch (error) {
    throw new Error(`Failed to process JSON file: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function indexDocuments(): Promise<IndexResult> {
  const dataDir = path.join(process.cwd(), "data");
  const rootDir = process.cwd();
  
  if (!fs.existsSync(dataDir)) {
    throw new Error(`Data directory not found: ${dataDir}`);
  }

  // Get files from data directory
  const dataFiles = fs.readdirSync(dataDir).filter(
    (file) => file.endsWith(".txt") || file.endsWith(".md") || file.endsWith(".json")
  );

  // Check for JSON file in root directory
  const rootJsonFile = "meander_dashboard_full_data.json";
  const rootJsonPath = path.join(rootDir, rootJsonFile);
  const hasRootJson = fs.existsSync(rootJsonPath);

  const allFiles: { path: string; name: string; isJson: boolean }[] = [];

  // Add data directory files
  for (const file of dataFiles) {
    allFiles.push({
      path: path.join(dataDir, file),
      name: file,
      isJson: file.endsWith(".json"),
    });
  }

  // Add root JSON file if it exists
  if (hasRootJson) {
    allFiles.push({
      path: rootJsonPath,
      name: rootJsonFile,
      isJson: true,
    });
  }

  if (allFiles.length === 0) {
    throw new Error("No .txt, .md, or .json files found");
  }

  const index = await getPineconeIndex();

  // Clear old vectors so outdated personal data (like previous names/emails/phones) is fully removed
  try {
    const anyIndex: any = index as any;
    if (typeof anyIndex.deleteAll === "function") {
      await anyIndex.deleteAll();
      console.log("🧹 Cleared existing vectors from Pinecone index using deleteAll().");
    } else if (typeof anyIndex.deleteMany === "function") {
      await anyIndex.deleteMany({ filter: {} });
      console.log("🧹 Cleared existing vectors from Pinecone index using deleteMany({}).");
    } else {
      console.warn("⚠️ Could not find a supported method to clear the Pinecone index; old data may remain.");
    }
  } catch (error) {
    console.warn(
      "⚠️ Failed to clear existing vectors from Pinecone index before re-indexing. Old data may still appear:",
      error
    );
  }
  const embeddings = getEmbeddings();
  const textSplitter = getTextSplitter();

  let totalChunks = 0;
  const errors: string[] = [];

  for (const fileInfo of allFiles) {
    try {
      let text: string;
      let personChunks: string[] = [];

      if (fileInfo.isJson) {
        // Process JSON file - get both full text and person-level chunks
        const result = processJsonFile(fileInfo.path);
        text = result.text;
        personChunks = result.personChunks;
      } else {
        // Process text/markdown file
        text = fs.readFileSync(fileInfo.path, "utf-8");
      }

      if (!text || text.trim().length === 0) {
        console.warn(`⚠️  Skipping ${fileInfo.name}: empty content`);
        continue;
      }

      // Create chunks from full text
      const textChunks = await textSplitter.createDocuments([text], [
        { source: fileInfo.name },
      ]);
      
      // Add person-level chunks for JSON files (these are optimized for search)
      const allChunks = [...textChunks];
      if (personChunks.length > 0) {
        // Filter out empty or invalid chunks
        const validPersonChunks = personChunks.filter(
          (chunk) => chunk && typeof chunk === "string" && chunk.trim().length > 0
        );
        
        if (validPersonChunks.length > 0) {
          try {
            // Create documents from person chunks
            const personDocs = await textSplitter.createDocuments(validPersonChunks, [
              { source: `${fileInfo.name}_persons` },
            ]);
            allChunks.push(...personDocs);
          } catch (error) {
            console.error(`Error creating person documents for ${fileInfo.name}:`, error);
            // Continue with text chunks only if person chunks fail
          }
        }
      }
      
      const chunks = allChunks;

      // Create vectors in batches
      const batchSize = 100;
      for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        
        const vectors = await Promise.all(
          batch.map(async (chunk, idx) => {
            const embedding = await embeddings.embedQuery(chunk.pageContent);
            return {
              id: `${fileInfo.name}-${i + idx}-${Date.now()}`,
              values: embedding,
              metadata: {
                text: chunk.pageContent,
                source: fileInfo.name,
                chunkIndex: i + idx,
              },
            };
          })
        );

        await index.upsert(vectors);
        totalChunks += vectors.length;
      }

      console.log(`✅ Indexed ${fileInfo.name}: ${chunks.length} chunks`);
    } catch (error) {
      const errorMsg = `Error processing ${fileInfo.name}: ${error instanceof Error ? error.message : String(error)}`;
      errors.push(errorMsg);
      console.error(errorMsg);
    }
  }

  return {
    success: errors.length === 0,
    filesProcessed: allFiles.length - errors.length,
    totalChunks,
    errors: errors.length > 0 ? errors : undefined,
  };
}

