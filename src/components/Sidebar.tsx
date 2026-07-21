import { Home, ChevronDown, Plus, X, Pencil, Trash2, LogIn, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import logo from "@/assets/logo.png";
import { ThemeToggle } from "./ThemeToggle";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Input } from "./ui/input";
import type { User } from "@supabase/supabase-js";

interface Chat {
  id: string;
  title: string;
  isActive?: boolean;
}

interface SidebarProps {
  chats: Chat[];
  onNewChat: () => void;
  onChatSelect: (chatId: string) => void;
  activeChatId?: string;
  onDeleteChat: (chatId: string) => void;
  onEditChat: (chatId: string, newTitle: string) => void;
  user: User | null;
  onSignOut: () => void;
  onAuthClick: () => void;
}

export const Sidebar = ({ 
  chats, 
  onNewChat, 
  onChatSelect, 
  activeChatId, 
  onDeleteChat, 
  onEditChat,
  user,
  onSignOut,
  onAuthClick 
}: SidebarProps) => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);

  const handleDeleteClick = (chatId: string) => {
    setChatToDelete(chatId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (chatToDelete) {
      onDeleteChat(chatToDelete);
      setChatToDelete(null);
    }
    setDeleteDialogOpen(false);
  };

  const handleEditClick = (chat: Chat) => {
    setEditingChatId(chat.id);
    setEditTitle(chat.title);
  };

  const handleEditSave = (chatId: string) => {
    if (editTitle.trim()) {
      onEditChat(chatId, editTitle.trim());
    }
    setEditingChatId(null);
    setEditTitle("");
  };

  const SidebarContent = () => (
    <aside className="w-80 h-screen border-r border-border/30 bg-background flex flex-col">
      {/* Logo & Theme Toggle */}
      <div className="p-6 border-b border-border/30 flex items-center justify-between">
        <img src={logo} alt="Wizang" className="w-32 h-auto" />
        <ThemeToggle />
      </div>

      {/* Chats Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <button className="w-full flex items-center justify-between px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors group">
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              <span className="font-medium">Chats</span>
            </div>
            <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          </button>

          {/* Chat List */}
          <div className="mt-2 space-y-1">
            {chats.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No chats yet</p>
            ) : (
              chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`group relative rounded-lg transition-colors ${
                    activeChatId === chat.id
                      ? "bg-primary/10 border-l-2 border-primary"
                      : "hover:bg-secondary/50"
                  }`}
                >
                  {editingChatId === chat.id ? (
                    <div className="flex items-center gap-2 px-3 py-2.5">
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleEditSave(chat.id);
                          if (e.key === "Escape") setEditingChatId(null);
                        }}
                        className="h-7 text-sm"
                        autoFocus
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2"
                        onClick={() => handleEditSave(chat.id)}
                      >
                        Save
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <button
                        onClick={() => {
                          onChatSelect(chat.id);
                          if (isMobile) setOpen(false);
                        }}
                        className={`flex-1 text-left px-3 py-2.5 text-sm ${
                          activeChatId === chat.id
                            ? "text-primary"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span className="block truncate">{chat.title}</span>
                      </button>
                      <div className="flex items-center gap-1 pr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => handleEditClick(chat)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => handleDeleteClick(chat.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* User Profile / Auth Section */}
      <div className="mt-auto p-4 border-t border-border/30 space-y-3">
        {user ? (
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.user_metadata?.avatar_url} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {user.email?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user.user_metadata?.full_name || user.email}
              </p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={onSignOut}
              className="h-8 w-8"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            onClick={() => {
              onAuthClick();
              if (isMobile) setOpen(false);
            }}
            variant="outline"
            className="w-full gap-2"
          >
            <LogIn className="w-4 h-4" />
            Sign In / Sign Up
          </Button>
        )}
        
        <Button
          onClick={() => {
            onNewChat();
            if (isMobile) setOpen(false);
          }}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </Button>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chat</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this chat? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="fixed top-4 left-4 z-50 md:hidden"
          >
            <Home className="w-5 h-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-80">
          <SidebarContent />
        </SheetContent>
      </Sheet>
    );
  }

  return <SidebarContent />;
};
