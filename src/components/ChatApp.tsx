import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import TypingIndicator from "./TypingIndicator";
import ChatSidebar from "./ChatSidebar";
import { useToast } from "@/hooks/use-toast";
import { useChatSessions } from "@/hooks/useChatSessions";
import type { Message } from "@/types/chat";
import axios from "axios";

const ChatApp = () => {
  const [isTyping, setIsTyping] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { toast } = useToast();
  
  const {
    sessions,
    currentSessionId,
    setCurrentSessionId,
    createNewSession,
    updateSessionMessages,
    deleteSession,
    getCurrentSession,
  } = useChatSessions();

  const currentSession = getCurrentSession();
  const messages = currentSession?.messages || [];

  // Update session messages when messages change
  // useEffect(() => {
  //   if (currentSessionId && messages.length > 0) {
  //     updateSessionMessages(currentSessionId, messages);
  //   }
  // }, [messages, currentSessionId, updateSessionMessages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isGenerating) return;

    // Create new session if none exists
    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = createNewSession();
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      content: content.trim(),
      role: "user",
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    updateSessionMessages(sessionId, updatedMessages);
    setIsTyping(true);
    setIsGenerating(true);

    // Create new abort controller for this request
    abortControllerRef.current = new AbortController();

    try {
      const response = await axios.post(
        "https://code-converter-server-lek2.onrender.com/convert",
        { message: content.trim() },
        { 
          signal: abortControllerRef.current.signal,
          timeout: 600000 // 60 second timeout
        }
      );

      setIsTyping(false);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.data.result || "I'm sorry, I didn't receive a proper response.",
        role: "assistant",
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      updateSessionMessages(sessionId, finalMessages);
    } catch (error) {
      setIsTyping(false);
      
      if (axios.isCancel(error)) {
        toast({
          title: "Request cancelled",
          description: "The response generation was stopped.",
        });
      } else {
        console.error("Failed to send message:", error);
        toast({
          title: "Connection Error",
          description: "Failed to connect to the chat server. Please make sure the server is running on http://localhost:8001",
          variant: "destructive",
        });
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const stopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
      setIsGenerating(false);
    }
  };

  const regenerateResponse = async () => {
    if (messages.length < 2 || isGenerating || !currentSessionId) return;

    // Find the last user message
    const lastUserMessage = [...messages].reverse().find(msg => msg.role === "user");
    if (!lastUserMessage) return;

    // Remove the last assistant message
    const updatedMessages = messages.slice(0, -1);
    updateSessionMessages(currentSessionId, updatedMessages);
    
    // Regenerate response
    await sendMessage(lastUserMessage.content);
  };

  const clearChat = () => {
    if (currentSessionId) {
      updateSessionMessages(currentSessionId, []);
      toast({
        title: "Chat cleared",
        description: "All messages have been removed.",
      });
    }
  };

  const handleNewSession = () => {
    createNewSession();
  };

  const handleSessionSelect = (sessionId: string) => {
    setCurrentSessionId(sessionId);
  };

  const handleDeleteSession = (sessionId: string) => {
    if (sessions.length <= 1) {
      toast({
        title: "Cannot delete",
        description: "You must have at least one session.",
        variant: "destructive",
      });
      return;
    }
    deleteSession(sessionId);
  };

  const lastMessage = messages[messages.length - 1];
  const showRegenerateButton = lastMessage?.role === "assistant" && !isGenerating;

  return (
    <div className="flex h-screen bg-chat-background">
      <ChatSidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSessionSelect={handleSessionSelect}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
      />
      
      <div className="flex flex-col flex-1">
        <ChatHeader onClearChat={clearChat} />
        
        <div className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto px-4 py-6">
            <div className="max-w-3xl mx-auto space-y-6">
              <AnimatePresence mode="popLayout">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
              </AnimatePresence>

              {isTyping && <TypingIndicator />}

              {showRegenerateButton && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-center"
                >
                  <button
                    onClick={regenerateResponse}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground hover:text-foreground border border-border rounded-lg hover:bg-secondary/50 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Regenerate response
                  </button>
                </motion.div>
              )}
            </div>
            <div ref={messagesEndRef} />
          </div>
        </div>

        <ChatInput 
          onSendMessage={sendMessage} 
          isGenerating={isGenerating}
          onStopGenerating={stopGenerating}
        />
      </div>
    </div>
  );
};

export default ChatApp;