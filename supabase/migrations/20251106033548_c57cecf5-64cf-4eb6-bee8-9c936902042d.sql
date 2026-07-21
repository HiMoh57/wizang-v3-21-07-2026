-- Enable realtime for chats table
ALTER PUBLICATION supabase_realtime ADD TABLE public.chats;

-- Enable realtime for messages table
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;