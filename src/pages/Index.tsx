import { ThemeProvider } from "next-themes";
import ChatApp from "@/components/ChatApp";

const Index = () => {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <div className="min-h-screen bg-chat-background">
        <ChatApp />
      </div>
    </ThemeProvider>
  );
};

export default Index;
