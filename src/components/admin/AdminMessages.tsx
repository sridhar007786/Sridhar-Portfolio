import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Mail, MailOpen, Trash2 } from "lucide-react";

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean | null;
  created_at: string;
}

const AdminMessages = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = async () => {
    const { data } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });
    setMessages(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchMessages(); }, []);

  const toggleRead = async (msg: Message) => {
    await supabase.from("messages").update({ is_read: !msg.is_read }).eq("id", msg.id);
    fetchMessages();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this message?")) return;
    const { error } = await supabase.from("messages").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Message deleted" });
    fetchMessages();
  };

  const unreadCount = messages.filter((m) => !m.is_read).length;

  if (loading) return <div className="text-muted-foreground text-sm">Loading messages...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Messages</h2>
        {unreadCount > 0 && (
          <span className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
            {unreadCount} unread
          </span>
        )}
      </div>

      {messages.length === 0 && (
        <div className="glass rounded-xl p-8 text-center text-muted-foreground text-sm">No messages yet.</div>
      )}

      {messages.map((msg) => (
        <div key={msg.id} className={`glass rounded-xl p-5 transition-all ${!msg.is_read ? "border-l-4 border-l-primary" : "opacity-75"}`}>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-sm">{msg.name}</span>
                <span className="text-xs text-muted-foreground">({msg.email})</span>
              </div>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{msg.message}</p>
              <p className="text-xs text-muted-foreground mt-2">
                {new Date(msg.created_at).toLocaleDateString("en-IN", {
                  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                })}
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => toggleRead(msg)}
                className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"
                title={msg.is_read ? "Mark unread" : "Mark read"}
              >
                {msg.is_read ? <MailOpen size={16} /> : <Mail size={16} />}
              </button>
              <button
                onClick={() => handleDelete(msg.id)}
                className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"
                title="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdminMessages;
