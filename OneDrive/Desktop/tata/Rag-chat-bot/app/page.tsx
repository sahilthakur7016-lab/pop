"use client";

import { useState, useRef, useEffect } from "react";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import TypingIndicator from "@/components/TypingIndicator";
import Header from "@/components/Header";
import { MessageSquare, Zap, BookOpen, Award } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState("");
  const [isIndexed, setIsIndexed] = useState<boolean | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentResponse]);

  const checkIndexStatus = async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setIsIndexed((data.pinecone?.totalVectors || 0) > 0);
    } catch {
      setIsIndexed(false);
    }
  };

  useEffect(() => {
    // Check indexing status
    checkIndexStatus();
    // Check every 3 seconds for faster updates
    const interval = setInterval(checkIndexStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  // Listen for storage events (when Header updates status)
  useEffect(() => {
    const handleStorageChange = () => {
      checkIndexStatus();
    };
    
    window.addEventListener('storage', handleStorageChange);
    // Also listen for custom event
    window.addEventListener('indexStatusChanged', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('indexStatusChanged', handleStorageChange);
    };
  }, []);

  const handleSend = async (question: string) => {
    // Add user message
    const userMessage: Message = {
      role: "user",
      content: question,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setCurrentResponse(""); // Reset current response
    
    // Small delay to ensure state is updated
    await new Promise(resolve => setTimeout(resolve, 10));

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question, stream: true }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Server error: ${response.status} ${response.statusText}`
        );
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let buffer = "";
        let accumulatedResponse = ""; // Local variable to track response
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            // Handle any remaining data in buffer
            if (buffer) {
              const lines = buffer.split("\n");
              for (const line of lines) {
                if (line.startsWith("data: ")) {
                  const data = line.slice(6);
                  if (data !== "[DONE]") {
                    try {
                      const parsed = JSON.parse(data);
                      if (parsed.error) {
                        throw new Error(parsed.error);
                      }
                      if (parsed.token) {
                        accumulatedResponse += parsed.token;
                        setCurrentResponse(accumulatedResponse);
                      }
                    } catch (e) {
                      if (e instanceof Error && e.message.includes("error")) {
                        throw e;
                      }
                    }
                  }
                }
              }
            }
            // Save final message
            if (accumulatedResponse.trim()) {
              const assistantMessage: Message = {
                role: "assistant",
                content: accumulatedResponse,
                timestamp: new Date(),
              };
              setMessages((prev) => [...prev, assistantMessage]);
            }
            setCurrentResponse("");
            setIsLoading(false);
            break;
          }

          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;
          const lines = buffer.split("\n");
          buffer = lines.pop() || ""; // Keep incomplete line in buffer

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") {
                // Save complete message
                if (accumulatedResponse.trim()) {
                  const assistantMessage: Message = {
                    role: "assistant",
                    content: accumulatedResponse,
                    timestamp: new Date(),
                  };
                  setMessages((prev) => [...prev, assistantMessage]);
                }
                setCurrentResponse("");
                setIsLoading(false);
                return;
              }

              try {
                const parsed = JSON.parse(data);
                if (parsed.error) {
                  // Handle error from server
                  throw new Error(parsed.error);
                }
                if (parsed.token) {
                  accumulatedResponse += parsed.token;
                  setCurrentResponse(accumulatedResponse); // Update state with accumulated response
                }
              } catch (e) {
                if (e instanceof Error && e.message.includes("error")) {
                  throw e; // Re-throw actual errors
                }
                // Ignore parse errors for malformed data
              }
            }
          }
        }
      }
    } catch (error) {
      const errorMessage: Message = {
        role: "assistant",
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : "Unknown error"}. Please try again.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      setIsLoading(false);
      setCurrentResponse("");
    }
  };

  const exampleQuestions = [
    {
      icon: MessageSquare,
      text: "What skills are in my resume?",
      color: "from-blue-500 to-blue-600",
    },
    {
      icon: Zap,
      text: "What is my best project?",
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: BookOpen,
      text: "In which tech am I strong?",
      color: "from-green-500 to-green-600",
    },
    {
      icon: Award,
      text: "Tell me a summary of my experience?",
      color: "from-orange-500 to-orange-600",
    },
  ];

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Header />

      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Warning Banner - Show only when not indexed */}
        {isIndexed === false && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800 px-4 py-3 animate-in slide-in-from-top">
            <div className="max-w-4xl mx-auto flex items-center gap-3">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                <strong>Documents not indexed!</strong> Please click the &quot;Index Data&quot; button in the header to index your resume documents before asking questions.
              </p>
            </div>
          </div>
        )}

        {/* Success Banner - Show when indexed */}
        {isIndexed === true && (
          <div className="bg-green-50 dark:bg-green-900/20 border-b border-green-200 dark:border-green-800 px-4 py-3 animate-in slide-in-from-top">
            <div className="max-w-4xl mx-auto flex items-center gap-3">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm text-green-800 dark:text-green-200">
                <strong>Documents indexed successfully!</strong> You can now ask questions about your resume, projects, skills, and achievements.
              </p>
            </div>
          </div>
        )}

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-4xl mx-auto">
            {messages.length === 0 && !isLoading && (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mb-6 shadow-lg">
                  <MessageSquare className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                  Welcome to RAG Resume Chatbot! 👋
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                  Ask me anything about your resume, projects, skills, or
                  achievements. I&apos;m powered by advanced RAG technology!
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                  {exampleQuestions.map((example, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(example.text)}
                      className={`group relative overflow-hidden rounded-xl bg-gradient-to-r ${example.color} p-4 text-left text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105`}
                    >
                      <div className="flex items-center gap-3">
                        <example.icon className="w-5 h-5 flex-shrink-0" />
                        <span className="font-medium text-sm">{example.text}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, idx) => (
              <ChatMessage key={idx} {...message} />
            ))}

            {/* Show streaming response */}
            {isLoading && (
              currentResponse ? (
                <ChatMessage
                  role="assistant"
                  content={currentResponse}
                  timestamp={new Date()}
                />
              ) : (
                <TypingIndicator />
              )
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <ChatInput onSend={handleSend} disabled={isLoading} />
      </main>
    </div>
  );
}

