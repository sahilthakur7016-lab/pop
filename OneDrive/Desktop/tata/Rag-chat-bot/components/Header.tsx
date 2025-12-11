"use client";

import { Sparkles, Database, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Header() {
  const [isIndexed, setIsIndexed] = useState<boolean | null>(null);
  const [isIndexing, setIsIndexing] = useState(false);

  useEffect(() => {
    checkIndexStatus();
  }, []);

  const checkIndexStatus = async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setIsIndexed((data.pinecone?.totalVectors || 0) > 0);
    } catch {
      setIsIndexed(false);
    }
  };

  const handleIndex = async () => {
    if (isIndexing) return; // Prevent multiple clicks
    
    setIsIndexing(true);
    
    // Show loading toast
    const toastId = toast.loading("Indexing documents...", {
      description: "Please wait while we process your resume data",
    });

    try {
      const res = await fetch("/api/index", { method: "POST" });
      const data = await res.json();
      
      if (data.success) {
        // Dismiss loading toast
        toast.dismiss(toastId);
        
        // Show success toast
        toast.success("Indexing Complete! 🎉", {
          description: `Processed ${data.filesProcessed} file(s) with ${data.totalChunks} chunks`,
          duration: 5000,
        });
        
        // Update status
        await checkIndexStatus();
        
        // Notify other components
        window.dispatchEvent(new Event('indexStatusChanged'));
      } else {
        // Dismiss loading toast
        toast.dismiss(toastId);
        
        // Show error toast
        toast.error("Indexing Failed", {
          description: data.message || "An error occurred during indexing",
          duration: 5000,
        });
      }
    } catch (error) {
      // Dismiss loading toast
      toast.dismiss(toastId);
      
      // Show error toast
      toast.error("Indexing Failed", {
        description: error instanceof Error ? error.message : "Unknown error occurred",
        duration: 5000,
      });
    } finally {
      setIsIndexing(false);
    }
  };

  return (
    <header className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                RAG Resume Chatbot
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                AI-Powered Resume Assistant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800">
              <Database className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {isIndexed === null
                  ? "Checking..."
                  : isIndexed
                  ? "Indexed"
                  : "Not Indexed"}
              </span>
            </div>
            <button
              onClick={handleIndex}
              disabled={isIndexing}
              className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2 min-w-[120px] justify-center"
            >
              {isIndexing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                "Index Data"
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

