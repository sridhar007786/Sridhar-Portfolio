import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { SortableList } from "./SortableList";

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  sort_order: number;
}

const iconOptions = ["Globe", "Bug", "Smartphone", "Code", "Palette", "Zap", "Layout", "Server", "Shield", "Search", "Settings", "Monitor"];
const emptyForm = { title: "", description: "", icon: "Code", sort_order: 0 };

const AdminServices = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [adding, setAdding] = useState(false);

  const fetchItems = async () => {
    const { data } = await supabase.from("services").select("*").order("sort_order");
    setItems((data as Service[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const handleSave = async () => {
    if (!user || !form.title.trim()) return;
    if (editingId) {
      const { error } = await supabase.from("services").update(form).eq("id", editingId);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Service updated!" });
    } else {
      const { error } = await supabase.from("services").insert({ ...form, user_id: user.id });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Service added!" });
    }
    setEditingId(null);
    setAdding(false);
    setForm(emptyForm);
    fetchItems();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Service deleted" });
    fetchItems();
  };

  const startEdit = (s: Service) => {
    setEditingId(s.id);
    setAdding(false);
    setForm({ title: s.title, description: s.description || "", icon: s.icon, sort_order: s.sort_order });
  };

  const cancel = () => { setEditingId(null); setAdding(false); setForm(emptyForm); };

  const inputClass = "w-full px-3 py-2 rounded-lg bg-secondary text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-primary/50";

  if (loading) return <div className="text-muted-foreground text-sm">Loading services...</div>;

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Services</h2>
        {!adding && !editingId && (
          <button onClick={() => { setAdding(true); setForm(emptyForm); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
            <Plus size={16} /> Add Service
          </button>
        )}
      </div>

      {(adding || editingId) && (
        <div className="mb-6 p-4 rounded-xl bg-secondary/50 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Service title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <select className={inputClass} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
              {iconOptions.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
            </select>
          </div>
          <textarea rows={3} className={`${inputClass} resize-none`} placeholder="Description..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input type="number" className={inputClass + " max-w-[120px]"} placeholder="Sort order" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
          <div className="flex gap-2">
            <button onClick={handleSave} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
              <Save size={14} /> {editingId ? "Update" : "Add"}
            </button>
            <button onClick={cancel} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-sm font-medium hover:bg-destructive/10">
              <X size={14} /> Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {items.length === 0 && <p className="text-sm text-muted-foreground">No services yet. Add your first service above.</p>}
        <SortableList
          items={items}
          setItems={setItems}
          table="services"
          renderItem={(s) => (
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-secondary">{s.icon}</span>
                  <span className="font-medium text-sm">{s.title}</span>
                </div>
                {s.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{s.description}</p>}
              </div>
              <div className="flex gap-1 ml-3">
                <button onClick={() => startEdit(s)} className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-foreground"><Pencil size={14} /></button>
                <button onClick={() => handleDelete(s.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default AdminServices;
