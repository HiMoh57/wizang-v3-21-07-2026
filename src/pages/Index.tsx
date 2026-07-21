import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";
import { ChatInterface } from "@/components/ChatInterface";
import { ChatResults } from "@/components/ChatResults";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { User, Session } from "@supabase/supabase-js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Chat {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

interface SearchResult {
  query: string;
  answer: string;
  sources: Array<{
    title: string;
    url: string;
    snippet: string;
  }>;
  timestamp: string;
}

const Index = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [unauthMessageCount, setUnauthMessageCount] = useState(0);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadChats(session.user.id);
        setUnauthMessageCount(0);
      } else {
        setChats([]);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadChats(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Abort any in-flight fetch on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Real-time subscription for chats
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('chats-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chats',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          console.log('Chat change received:', payload);
          loadChats(user.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const loadChats = async (userId: string) => {
    const { data, error } = await supabase
      .from("chats")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error loading chats:", error);
    } else {
      setChats(data || []);
    }
  };

  const handleSearch = async (query: string, files?: File[], retryCount = 0) => {
    if (!user) {
      if (unauthMessageCount >= 3) {
        setShowAuthDialog(true);
        return;
      }
      setUnauthMessageCount(prev => prev + 1);
    }

    // Abort any existing in-flight request
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    // Initialize an empty result for the stream to append to
    setResult({ query, answer: "", sources: [], timestamp: new Date().toISOString() });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      const response = await fetch(`${supabaseUrl}/functions/v1/live-answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token || anonKey}`
        },
        body: JSON.stringify({ query, stream: true }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("Stream not supported");

      const decoder = new TextDecoder();
      let buffer = '';
      let fullAnswer = '';
      let finalSources: any[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') {
              toast.success(`Stream complete!`);
              break;
            }
            try {
              const event = JSON.parse(dataStr);
              if (event.type === 'metadata') {
                finalSources = event.data.sources;
                setResult(prev => prev ? { ...prev, sources: finalSources } : null);
              } else if (event.type === 'chunk') {
                fullAnswer += event.text;
                setResult(prev => prev ? { ...prev, answer: fullAnswer } : null);
              } else if (event.type === 'error') {
                throw new Error(event.error);
              }
            } catch (e) {
               // Ignore partial JSON parsing errors
            }
          }
        }
      }

      if (user) {
        await saveMessageToChat(query, fullAnswer, finalSources);
      }

    } catch (err) {
      // Don't show error toast if the request was intentionally aborted
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      console.error("Search error:", err);
      toast.error("⚠️ Something went wrong. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  const saveMessageToChat = async (query: string, answer: string, sources: any[]) => {
    if (!user) return;

    try {
      // Create or update chat
      let chatId = currentChatId;

      if (!chatId) {
        // Create new chat with first 50 chars of query as title
        const title = query.slice(0, 50) + (query.length > 50 ? "..." : "");
        const { data: newChat, error: chatError } = await supabase
          .from("chats")
          .insert({ user_id: user.id, title })
          .select()
          .single();

        if (chatError) throw chatError;
        chatId = newChat.id;
        setCurrentChatId(chatId);
        await loadChats(user.id);
      }

      // Save user message
      await supabase.from("messages").insert({
        chat_id: chatId,
        role: "user",
        content: query,
      });

      // Save assistant message
      await supabase.from("messages").insert({
        chat_id: chatId,
        role: "assistant",
        content: answer,
        sources: sources,
      });

      // Update chat's updated_at
      await supabase
        .from("chats")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", chatId);

    } catch (error) {
      console.error("Error saving message:", error);
    }
  };

  const handleNewChat = () => {
    setResult(null);
    setCurrentChatId(null);
  };

  const handleChatSelect = async (chatId: string) => {
    setCurrentChatId(chatId);

    // Load messages for this chat
    const { data: messages, error } = await supabase
      .from("messages")
      .select("*")
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error loading messages:", error);
      toast.error("Failed to load chat");
      return;
    }

    // Get the last assistant message to display
    const lastAssistant = messages.reverse().find(m => m.role === "assistant");
    if (lastAssistant) {
      setResult({
        query: messages.find(m => m.role === "user")?.content || "",
        answer: lastAssistant.content,
        sources: (lastAssistant.sources as any) || [],
        timestamp: lastAssistant.created_at,
      });
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("chats")
        .delete()
        .eq("id", chatId);

      if (error) throw error;

      toast.success("Chat deleted successfully");

      if (currentChatId === chatId) {
        handleNewChat();
      }

      await loadChats(user.id);
    } catch (error) {
      console.error("Error deleting chat:", error);
      toast.error("Failed to delete chat");
    }
  };

  const handleEditChat = async (chatId: string, newTitle: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("chats")
        .update({ title: newTitle })
        .eq("id", chatId);

      if (error) throw error;

      toast.success("Chat title updated");
      await loadChats(user.id);
    } catch (error) {
      console.error("Error updating chat:", error);
      toast.error("Failed to update chat title");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setChats([]);
    setCurrentChatId(null);
    setResult(null);
    setUnauthMessageCount(0);
    toast.success("Signed out successfully");
  };

  const handleAuthClick = () => {
    navigate("/login");
  };

  const isChatDisabled = !user && unauthMessageCount >= 3;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        chats={chats.map(chat => ({
          id: chat.id,
          title: chat.title,
          isActive: chat.id === currentChatId
        }))}
        onNewChat={handleNewChat}
        onChatSelect={handleChatSelect}
        activeChatId={currentChatId || undefined}
        onDeleteChat={handleDeleteChat}
        onEditChat={handleEditChat}
        user={user}
        onSignOut={handleSignOut}
        onAuthClick={handleAuthClick}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Skeleton/thinking indicator when loading with no answer yet */}
        {isLoading && result && !result.answer ? (
          <>
            <div className="flex-1 flex items-center justify-center px-4 md:px-8">
              <div className="space-y-4 w-full max-w-4xl">
                <div className="h-6 bg-muted/50 rounded animate-pulse w-3/4" />
                <div className="h-4 bg-muted/40 rounded animate-pulse w-full" />
                <div className="h-4 bg-muted/40 rounded animate-pulse w-5/6" />
                <div className="h-4 bg-muted/30 rounded animate-pulse w-2/3" />
                <p className="text-sm text-muted-foreground animate-pulse mt-4">Thinking...</p>
              </div>
            </div>
            <div className="border-t border-border/30">
              <ChatInterface
                onSearch={handleSearch}
                isLoading={isLoading}
                hasResults={true}
                disabled={isChatDisabled}
              />
            </div>
          </>
        ) : result ? (
          <>
            <ChatResults
              query={result.query}
              answer={result.answer}
              sources={result.sources}
              isStreaming={false}
            />
            <div className="border-t border-border/30">
              <ChatInterface
                onSearch={handleSearch}
                isLoading={isLoading}
                hasResults={true}
                disabled={isChatDisabled}
              />
            </div>
          </>
        ) : (
          <ChatInterface
            onSearch={handleSearch}
            isLoading={isLoading}
            hasResults={false}
            disabled={isChatDisabled}
          />
        )}
      </div>

      {/* Auth Dialog */}
      <AlertDialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign in to Continue</AlertDialogTitle>
            <AlertDialogDescription>
              You've reached the limit of 3 messages. Please sign in to continue chatting with unlimited messages and save your chat history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => {
              setShowAuthDialog(false);
              navigate("/login");
            }}>
              Sign In / Sign Up
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
