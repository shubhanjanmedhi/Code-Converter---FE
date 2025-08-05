import { useState, type KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isGenerating: boolean;
  onStopGenerating: () => void;
}

const ChatInput = ({ onSendMessage, isGenerating, onStopGenerating }: ChatInputProps) => {
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (message.trim() && !isGenerating) {
      onSendMessage(message);
      setMessage("");
      console.log(message)
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="sticky bottom-0 bg-chat-background border-t border-header-border">
      <div className="max-w-3xl mx-auto p-4">
        <div className="relative flex items-end gap-3">
          <div className="flex-1 relative">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              className="min-h-[50px] max-h-[200px] resize-none bg-input-background border-input-border focus:border-input-focus focus:ring-input-focus pr-12 rounded-xl"
              disabled={isGenerating}
            />
          </div>

          {isGenerating ? (
            <Button
              onClick={onStopGenerating}
              size="sm"
              variant="destructive"
              className="shrink-0"
            >
              <Square className="w-4 h-4 mr-2" />
              Stop
            </Button>
          ) : (
            <Button
              onClick={handleSend}
              disabled={!message.trim() || isGenerating}
              size="sm"
              className="shrink-0 bg-primary hover:bg-primary-hover text-primary-foreground"
            >
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
          )}
        </div>

        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center mt-2 text-sm text-muted-foreground"
          >
            <div className="flex items-center justify-center gap-2">
              <div className="animate-pulse-gentle">Generating response...</div>
            </div>
          </motion.div>
        )}

        <div className="text-xs text-muted-foreground text-center mt-2">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  );
};

export default ChatInput;