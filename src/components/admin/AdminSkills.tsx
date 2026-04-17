import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { SortableList } from "./SortableList";

interface Skill {
  id: string;
  name: string;
  proficiency: number;
  category: string;
  sort_order: number;
}

const emptySkill = { name: "", proficiency: 80, category: "Frontend", sort_order: 0 };

const AdminSkills = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptySkill);
  const [adding, setAdding] = useState(false);

  const fetchSkills = async () => {
    const { data } = await supabase.from("skills").select("*").order("sort_order");
    setSkills((data as Skill[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchSkills(); }, []);

  const handleSave = async () => {
    if (!user || !form.name.trim()) return;
    if (editingId) {
      const { error } = await supabase.from("skills").update(form).eq("id", editingId);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Skill updated!" });
    } else {
      const { error } = await supabase.from("skills").insert({ ...form, user_id: user.id });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Skill added!" });
    }
    setEditingId(null);
    setAdding(false);
    setForm(emptySkill);
    fetchSkills();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Skill deleted" });
    fetchSkills();
  };

  const startEdit = (s: Skill) => {
    setEditingId(s.id);
    setAdding(false);
    setForm({ name: s.name, proficiency: s.proficiency, category: s.category, sort_order: s.sort_order });
  };

  const cancel = () => { setEditingId(null); setAdding(false); setForm(emptySkill); };

  const inputClass = "w-full px-3 py-2 rounded-lg bg-secondary text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-primary/50";

  if (loading) return <div className="text-muted-foreground text-sm">Loading skills...</div>;

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Skills</h2>
        {!adding && !editingId && (
          <button onClick={() => { setAdding(true); setForm(emptySkill); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90">
            <Plus size={16} /> Add Skill
          </button>
        )}
      </div>

      {(adding || editingId) && (
        <div className="mb-6 p-4 rounded-xl bg-secondary/50 space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <input className={inputClass} placeholder="Skill name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {["Frontend", "Backend", "Tools", "Other"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Proficiency: {form.proficiency}%</label>
              <input type="range" min={0} max={100} value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })} className="w-full" />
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
        {skills.length === 0 && <p className="text-sm text-muted-foreground">No skills yet. Add your first skill above.</p>}
        <SortableList
          items={skills}
          setItems={setSkills}
          table="skills"
          renderItem={(s) => (
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{s.name}</span>
                  <span className="text-xs text-muted-foreground px-2 py-0.5 rounded-full bg-secondary">{s.category}</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary mt-1.5 max-w-xs">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${s.proficiency}%` }} />
                </div>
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

export default AdminSkills;
