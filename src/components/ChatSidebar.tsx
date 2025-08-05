import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MessageSquare, Trash2, Menu, X } from "lucide-react";
import type { ChatSession } from "@/types/chat";
import { Button } from "./ui/button";

interface ChatSidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSessionSelect: (sessionId: string) => void;
  onNewSession: () => void;
  onDeleteSession: (sessionId: string) => void;
}

const ChatSidebar = ({
  sessions,
  currentSessionId,
  onSessionSelect,
  onNewSession,
  onDeleteSession,
}: ChatSidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return "Today";
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString("en-US", { weekday: "long" });
    } else {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }
  };

  const groupedSessions = sessions.reduce((groups, session) => {
    const dateGroup = formatDate(session.updatedAt);
    if (!groups[dateGroup]) {
      groups[dateGroup] = [];
    }
    groups[dateGroup].push(session);
    return groups;
  }, {} as Record<string, ChatSession[]>);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar border-r border-border">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <Button
          onClick={onNewSession}
          className={`w-full gap-2 bg-primary hover:bg-primary/90 ${isCollapsed ? "justify-center" : "justify-start"}`}
        >
          <Plus className="w-4 h-4" />
          {!isCollapsed && "New Chat"}
        </Button>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto p-2">
        <AnimatePresence>
          {Object.entries(groupedSessions).map(([dateGroup, groupSessions]) => (
            <motion.div
              key={dateGroup}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4"
            >
              {!isCollapsed && (
                <h3 className="text-xs font-medium text-muted-foreground mb-2 px-2">
                  {dateGroup}
                </h3>
              )}
              <div className="space-y-1">
                {groupSessions.map((session) => (
                  <motion.div
                    key={session.id}
                    layout
                    className="group relative"
                  >
                    <button
                      onClick={() => onSessionSelect(session.id)}
                      className={`w-full text-left p-2 rounded-lg transition-colors hover:bg-secondary/50 flex items-center gap-2 ${
                        currentSessionId === session.id 
                          ? "bg-secondary text-secondary-foreground" 
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 flex-shrink-0" />
                      {!isCollapsed && (
                        <span className="truncate flex-1 text-sm">
                          {session.title}
                        </span>
                      )}
                    </button>
                    
                    {!isCollapsed && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSession(session.id);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-destructive/20 rounded"
                      >
                        <Trash2 className="w-3 h-3 text-destructive" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Toggle Button */}
      <div className="p-2 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full justify-center"
        >
          {isCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );

  return (
    <motion.div
      animate={{ width: isCollapsed ? 60 : 280 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="flex-shrink-0 h-screen"
    >
      {sidebarContent}
    </motion.div>
  );
};

export default ChatSidebar;