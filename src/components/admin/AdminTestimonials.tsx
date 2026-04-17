import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Save, X, Star } from "lucide-react";
import { SortableList } from "./SortableList";

interface Testimonial {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  content: string;
  rating: number;
  sort_order: number;
}

const emptyForm = { name: "", role: "", company: "", content: "", rating: 5, sort_order: 0 };

const AdminTestimonials = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [adding, setAdding] = useState(false);

  const fetchItems = async () => {
    const { data } = await supabase.from("testimonials").select("*").order("sort_order");
    setItems((data as Testimonial[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const handleSave = async () => {
    if (!user || !form.name.trim() || !form.content.trim()) return;
    if (editingId) {
      const { error } = await supabase.from("testimonials").update(form).eq("id", editingId);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Testimonial updated!" });
    } else {
      const { error } = await supabase.from("testimonials").insert({ ...form, user_id: user.id });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Testimonial added!" });
    }
    setEditingId(null);
    setAdding(false);
    setForm(emptyForm);
    fetchItems();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Testimonial deleted" });
    fetchItems();
  };

  const startEdit = (t: Testimonial) => {
    setEditingId(t.id);
    setAdding(false);
    setForm({ name: t.name, role: t.role || "", company: t.company || "", content: t.content, rating: t.rating, sort_order: t.sort_order });
  };

  const cancel = () => { setEditingId(null); setAdding(false); setForm(emptyForm); };

  const inputClass = "w-full px-3 py-2 rounded-lg bg-secondary text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-primary/50";

  if (loading) return <div className="text-muted-foreground text-sm">Loading testimonials...</div>;

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Testimonials</h2>
        {!adding && !editingId && (
          <button onClick={() => { setAdding(true); setForm(emptyForm); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
            <Plus size={16} /> Add Testimonial
          </button>
        )}
      </div>

      {(adding || editingId) && (
        <div className="mb-6 p-4 rounded-xl bg-secondary/50 space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <input className={inputClass} placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className={inputClass} placeholder="Role / Title" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <input className={inputClass} placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </div>
          <textarea rows={3} className={`${inputClass} resize-none`} placeholder="Testimonial content..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setForm({ ...form, rating: n })}>
                    <Star size={20} className={n <= form.rating ? "fill-primary text-primary" : "text-muted-foreground"} />
                  </button>
                ))}
              </div>
            </div>
            <input type="number" className={inputClass} placeholder="Sort order" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
          </div>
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
        {items.length === 0 && <p className="text-sm text-muted-foreground">No testimonials yet.</p>}
        <SortableList
          items={items}
          setItems={setItems}
          table="testimonials"
          renderItem={(t) => (
            <div className="flex items-start justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{t.name}</span>
                  {t.role && <span className="text-xs text-muted-foreground">· {t.role}</span>}
                  {t.company && <span className="text-xs text-muted-foreground">@ {t.company}</span>}
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 italic">"{t.content}"</p>
                <div className="flex gap-0.5 mt-1">
                  {Array.from({ length: t.rating }).map((_, j) => <Star key={j} size={10} className="fill-primary text-primary" />)}
                </div>
              </div>
              <div className="flex gap-1 ml-3 shrink-0">
                <button onClick={() => startEdit(t)} className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-foreground"><Pencil size={14} /></button>
                <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
};

export default AdminTestimonials;
