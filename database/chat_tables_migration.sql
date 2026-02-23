-- Chat System Migration for DK Clinic
-- This migration adds chat functionality to the existing schema

-- Create chat conversations table
CREATE TABLE IF NOT EXISTS chat_conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT DEFAULT 'New Chat',
  conversation_type TEXT DEFAULT 'general' CHECK (conversation_type IN ('general', 'patient_inquiry', 'appointment_booking', 'doctor_lookup', 'support')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived', 'closed')),
  participant_name TEXT,
  participant_email TEXT,
  context_data JSONB DEFAULT '{}'::jsonb, -- Store related patient_id, doctor_id, appointment_id, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  last_message_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID REFERENCES chat_conversations(id) ON DELETE CASCADE NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'function_call', 'function_response', 'system', 'error')),
  content TEXT NOT NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('user', 'ai', 'system')),
  sender_name TEXT DEFAULT 'User',
  metadata JSONB DEFAULT '{}'::jsonb, -- Store function call details, error info, formatting data
  ai_processing_data JSONB DEFAULT '{}'::jsonb, -- Store AI model info, tokens used, function calls made
  is_deleted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create trigger for chat conversations updated_at
CREATE TRIGGER update_chat_conversations_updated_at 
  BEFORE UPDATE ON chat_conversations 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for chat messages updated_at
CREATE TRIGGER update_chat_messages_updated_at 
  BEFORE UPDATE ON chat_messages 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to update conversation last_message_at when new message is added
CREATE OR REPLACE FUNCTION update_conversation_last_message_at()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE chat_conversations 
  SET last_message_at = timezone('utc'::text, now())
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to update conversation timestamp on new message
CREATE TRIGGER update_conversation_on_new_message
  AFTER INSERT ON chat_messages
  FOR EACH ROW EXECUTE FUNCTION update_conversation_last_message_at();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS chat_conversations_type_idx ON chat_conversations(conversation_type);
CREATE INDEX IF NOT EXISTS chat_conversations_status_idx ON chat_conversations(status);
CREATE INDEX IF NOT EXISTS chat_conversations_updated_at_idx ON chat_conversations(last_message_at);
CREATE INDEX IF NOT EXISTS chat_conversations_context_idx ON chat_conversations USING gin(context_data);

CREATE INDEX IF NOT EXISTS chat_messages_conversation_id_idx ON chat_messages(conversation_id);
CREATE INDEX IF NOT EXISTS chat_messages_sender_type_idx ON chat_messages(sender_type);
CREATE INDEX IF NOT EXISTS chat_messages_message_type_idx ON chat_messages(message_type);
CREATE INDEX IF NOT EXISTS chat_messages_created_at_idx ON chat_messages(created_at);
CREATE INDEX IF NOT EXISTS chat_messages_metadata_idx ON chat_messages USING gin(metadata);

-- Enable Row Level Security
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust security as needed in production)
CREATE POLICY "Enable all operations for all users" ON chat_conversations FOR ALL USING (true);
CREATE POLICY "Enable all operations for all users" ON chat_messages FOR ALL USING (true);

-- Insert sample conversation for testing
INSERT INTO chat_conversations (title, conversation_type, participant_name, participant_email, context_data) VALUES
  ('Welcome Chat', 'general', 'Clinic Staff', 'staff@dkclinic.com', '{"welcome": true}')
ON CONFLICT DO NOTHING;