import fs from "fs";
import path from "path";

/**
 * Direct search in JSON file for exact matches (phone, email, employee code)
 * This is faster and more accurate than RAG for exact lookups
 */
/**
 * Filter students/employees by college name
 */
export function filterByCollege(collegeName: string): any[] {
  const rootDir = process.cwd();
  const jsonPath = path.join(rootDir, "meander_dashboard_full_data.json");
  
  if (!fs.existsSync(jsonPath)) {
    console.error(`JSON file not found at: ${jsonPath}`);
    return [];
  }

  try {
    const jsonContent = fs.readFileSync(jsonPath, "utf-8");
    if (!jsonContent || jsonContent.trim().length === 0) {
      console.error("JSON file is empty");
      return [];
    }
    const jsonData = JSON.parse(jsonContent);
    
    const results: any[] = [];
    const searchLower = collegeName.toLowerCase();
    
    // Search through all API endpoints
    for (const [endpoint, response] of Object.entries(jsonData)) {
      if (typeof response !== "object" || !response) continue;
      
      const resp = response as any;
      const data = resp.data || resp;
      
      // Extract items array
      let items: any[] = [];
      if (Array.isArray(data)) {
        items = data;
      } else if (data.items && Array.isArray(data.items)) {
        items = data.items;
      } else if (data.name || data.email || data.phone) {
        items = [data];
      }
      
      // Filter by college name
      for (const item of items) {
        if (!item || typeof item !== "object") continue;
        
        let match = false;
        
        // Check college field
        if (item.college) {
          if (typeof item.college === "object" && item.college.name) {
            if (item.college.name.toLowerCase().includes(searchLower)) {
              match = true;
            }
          } else if (typeof item.college === "string") {
            if (item.college.toLowerCase().includes(searchLower)) {
              match = true;
            }
          }
        }
        
        if (match) {
          results.push(item);
        }
      }
    }
    
    return results;
  } catch (error) {
    console.error("College filter error:", error);
    return [];
  }
}

/**
 * Filter by course name
 */
export function filterByCourse(courseName: string): any[] {
  const rootDir = process.cwd();
  const jsonPath = path.join(rootDir, "meander_dashboard_full_data.json");
  
  if (!fs.existsSync(jsonPath)) {
    return [];
  }

  try {
    const jsonContent = fs.readFileSync(jsonPath, "utf-8");
    const jsonData = JSON.parse(jsonContent);
    
    const results: any[] = [];
    const searchLower = courseName.toLowerCase();
    
    for (const [endpoint, response] of Object.entries(jsonData)) {
      if (typeof response !== "object" || !response) continue;
      
      const resp = response as any;
      const data = resp.data || resp;
      
      let items: any[] = [];
      if (Array.isArray(data)) {
        items = data;
      } else if (data.items && Array.isArray(data.items)) {
        items = data.items;
      } else if (data.name || data.email || data.phone) {
        items = [data];
      }
      
      for (const item of items) {
        if (!item || typeof item !== "object") continue;
        
        let match = false;
        
        if (item.course_id) {
          if (typeof item.course_id === "object" && item.course_id.title) {
            if (item.course_id.title.toLowerCase().includes(searchLower)) {
              match = true;
            }
          }
        }
        
        if (match) {
          results.push(item);
        }
      }
    }
    
    return results;
  } catch (error) {
    console.error("Course filter error:", error);
    return [];
  }
}

export function directSearchInJSON(
  searchTerm: string,
  searchType: "phone" | "email" | "code" | "name"
): any[] {
  const rootDir = process.cwd();
  const jsonPath = path.join(rootDir, "meander_dashboard_full_data.json");
  
  if (!fs.existsSync(jsonPath)) {
    console.error(`JSON file not found at: ${jsonPath}`);
    return [];
  }

  try {
    const jsonContent = fs.readFileSync(jsonPath, "utf-8");
    if (!jsonContent || jsonContent.trim().length === 0) {
      console.error("JSON file is empty");
      return [];
    }
    const jsonData = JSON.parse(jsonContent);
    
    const results: any[] = [];
    
    // Search through all API endpoints
    for (const [endpoint, response] of Object.entries(jsonData)) {
      if (typeof response !== "object" || !response) continue;
      
      const resp = response as any;
      const data = resp.data || resp;
      
      // Extract items array
      let items: any[] = [];
      if (Array.isArray(data)) {
        items = data;
      } else if (data.items && Array.isArray(data.items)) {
        items = data.items;
      } else if (data.name || data.email || data.phone) {
        items = [data];
      }
      
      // Search in items
      for (const item of items) {
        if (!item || typeof item !== "object") continue;
        
        let match = false;
        
        switch (searchType) {
          case "phone":
            if (item.phone && item.phone.toString().includes(searchTerm)) {
              match = true;
            }
            break;
          case "email":
            if (item.email && item.email.toLowerCase().includes(searchTerm.toLowerCase())) {
              match = true;
            }
            break;
          case "code":
            if (item.employee_code && item.employee_code.toString().includes(searchTerm)) {
              match = true;
            }
            break;
          case "name":
            if (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) {
              match = true;
            }
            break;
        }
        
        if (match) {
          results.push(item);
        }
      }
    }
    
    return results;
  } catch (error) {
    console.error("Direct search error:", error);
    return [];
  }
}

/**
 * Format person data for display
 */
export function formatPersonData(person: any): string {
  let text = "";
  
  if (person.name) text += `**Name:** ${person.name}\n`;
  if (person.email) text += `**Email:** ${person.email}\n`;
  if (person.phone) text += `**Phone:** ${person.phone}\n`;
  if (person.employee_code) text += `**Employee Code:** ${person.employee_code}\n`;
  if (person.roles) text += `**Role:** ${person.roles}\n`;
  if (person.designation) text += `**Designation:** ${person.designation}\n`;
  if (person.salary !== undefined) text += `**Salary:** ${person.salary}\n`;
  if (person.marriage_status) text += `**Marriage Status:** ${person.marriage_status}\n`;
  if (person.father_name) text += `**Father's Name:** ${person.father_name}\n`;
  if (person.mother_name) text += `**Mother's Name:** ${person.mother_name}\n`;
  
  if (person.college) {
    if (typeof person.college === "object" && person.college.name) {
      text += `**College:** ${person.college.name}\n`;
      if (person.college.address) text += `**College Address:** ${person.college.address}\n`;
    } else {
      text += `**College:** ${person.college}\n`;
    }
  }
  
  if (person.course_id) {
    if (typeof person.course_id === "object") {
      if (person.course_id.title) text += `**Course:** ${person.course_id.title}\n`;
      if (person.course_id.total_fees !== undefined) {
        text += `**Total Fees:** ${person.course_id.total_fees}\n`;
      }
    }
  }
  
  return text.trim();
}

/**
 * Format list of people for display (compact format)
 */
export function formatPersonList(people: any[], maxItems: number = 50): string {
  if (people.length === 0) {
    return "No records found.";
  }
  
  const displayCount = Math.min(people.length, maxItems);
  let text = `Found ${people.length} record(s). Showing top ${displayCount}:\n\n`;
  
  for (let i = 0; i < displayCount; i++) {
    const person = people[i];
    text += `${i + 1}. **${person.name || "N/A"}**\n`;
    
    if (person.email) text += `   Email: ${person.email}\n`;
    if (person.phone) text += `   Phone: ${person.phone}\n`;
    if (person.roles) text += `   Role: ${person.roles}\n`;
    if (person.designation) text += `   Designation: ${person.designation}\n`;
    
    if (person.college) {
      if (typeof person.college === "object" && person.college.name) {
        text += `   College: ${person.college.name}\n`;
      } else {
        text += `   College: ${person.college}\n`;
      }
    }
    
    if (person.course_id) {
      if (typeof person.course_id === "object" && person.course_id.title) {
        text += `   Course: ${person.course_id.title}\n`;
      }
    }
    
    text += "\n";
  }
  
  if (people.length > maxItems) {
    text += `\n... and ${people.length - maxItems} more records.`;
  }
  
  return text.trim();
}

