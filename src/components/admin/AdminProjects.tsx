import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pencil, Trash2, Save, X, Upload, Image } from "lucide-react";
import { SortableList } from "./SortableList";

interface Project {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  tags: string[] | null;
  category: string | null;
  demo_url: string | null;
  github_url: string | null;
  sort_order: number | null;
}

const emptyProject = {
  title: "",
  description: "",
  image_url: "",
  tags: "",
  category: "",
  demo_url: "",
  github_url: "",
  sort_order: 0,
};

const AdminProjects = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyProject);
  const [isNew, setIsNew] = useState(false);

  const fetchProjects = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true });
    setProjects(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchProjects(); }, [user]);

  const startEdit = (project: Project) => {
    setEditing(project.id);
    setIsNew(false);
    setForm({
      title: project.title,
      description: project.description || "",
      image_url: project.image_url || "",
      tags: (project.tags || []).join(", "),
      category: project.category || "",
      demo_url: project.demo_url || "",
      github_url: project.github_url || "",
      sort_order: project.sort_order || 0,
    });
  };

  const startNew = () => {
    setEditing("new");
    setIsNew(true);
    setForm(emptyProject);
  };

  const cancel = () => {
    setEditing(null);
    setIsNew(false);
  };

  const handleSave = async () => {
    if (!user || !form.title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      image_url: form.image_url.trim() || null,
      tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : null,
      category: form.category.trim() || null,
      demo_url: form.demo_url.trim() || null,
      github_url: form.github_url.trim() || null,
      sort_order: form.sort_order,
    };

    if (isNew) {
      const { error } = await supabase.from("projects").insert({ ...payload, user_id: user.id });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Project added!" });
    } else {
      const { error } = await supabase.from("projects").update(payload).eq("id", editing!);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Project updated!" });
    }
    cancel();
    fetchProjects();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Project deleted" });
    fetchProjects();
  };

  const inputClass =
    "w-full px-3 py-2 rounded-lg bg-secondary text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-primary/50";

  if (loading) return <div className="text-muted-foreground text-sm">Loading projects...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Projects</h2>
        <button onClick={startNew} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <Plus size={16} /> Add Project
        </button>
      </div>

      {(editing === "new" || isNew) && (
        <div className="glass rounded-xl p-5 space-y-3">
          <h3 className="font-semibold text-sm">New Project</h3>
          <ProjectForm form={form} setForm={setForm} inputClass={inputClass} userId={user?.id} />
          <div className="flex gap-2">
            <button onClick={handleSave} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm"><Save size={14} /> Save</button>
            <button onClick={cancel} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm"><X size={14} /> Cancel</button>
          </div>
        </div>
      )}

      {projects.length === 0 && !isNew && (
        <div className="glass rounded-xl p-8 text-center text-muted-foreground text-sm">No projects yet. Add your first one!</div>
      )}

      <SortableList
        items={projects}
        setItems={setProjects}
        table="projects"
        itemClassName="mb-3"
        renderItem={(p) => (
          <div className="glass rounded-xl p-5">
            {editing === p.id ? (
              <div className="space-y-3">
                <ProjectForm form={form} setForm={setForm} inputClass={inputClass} userId={user?.id} />
                <div className="flex gap-2">
                  <button onClick={handleSave} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm"><Save size={14} /> Save</button>
                  <button onClick={cancel} className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm"><X size={14} /> Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <Image size={18} className="text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{p.title}</h3>
                    <p className="text-xs text-muted-foreground truncate">{p.category} · {(p.tags || []).join(", ")}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => startEdit(p)} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground"><Pencil size={16} /></button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 size={16} /></button>
                </div>
              </div>
            )}
          </div>
        )}
      />
    </div>
  );
};

interface ProjectFormProps {
  form: typeof emptyProject;
  setForm: (f: typeof emptyProject) => void;
  inputClass: string;
  userId?: string;
}

const ProjectForm = ({ form, setForm, inputClass, userId }: ProjectFormProps) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${userId}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("project-images")
      .upload(path, file, { upsert: true });

    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("project-images").getPublicUrl(path);
    setForm({ ...form, image_url: urlData.publicUrl });
    setUploading(false);
    toast({ title: "Image uploaded!" });
  };

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      <div className="sm:col-span-2">
        <label className="text-xs font-medium mb-1 block">Title *</label>
        <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>
      <div className="sm:col-span-2">
        <label className="text-xs font-medium mb-1 block">Description</label>
        <textarea rows={3} className={`${inputClass} resize-none`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>

      {/* Image upload */}
      <div className="sm:col-span-2">
        <label className="text-xs font-medium mb-1 block">Project Image</label>
        <div className="flex items-center gap-3">
          {form.image_url ? (
            <img src={form.image_url} alt="Preview" className="w-20 h-14 rounded-lg object-cover" />
          ) : (
            <div className="w-20 h-14 rounded-lg bg-secondary flex items-center justify-center">
              <Image size={20} className="text-muted-foreground" />
            </div>
          )}
          <div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-xs font-medium hover:bg-primary/10 transition-colors disabled:opacity-50"
            >
              <Upload size={12} />
              {uploading ? "Uploading..." : "Upload Image"}
            </button>
          </div>
        </div>
        <input className={`${inputClass} mt-2`} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="Or paste image URL" />
      </div>

      <div>
        <label className="text-xs font-medium mb-1 block">Category</label>
        <input className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Web, Mobile" />
      </div>
      <div>
        <label className="text-xs font-medium mb-1 block">Tags (comma-separated)</label>
        <input className={inputClass} value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="React, TypeScript" />
      </div>
      <div>
        <label className="text-xs font-medium mb-1 block">Sort Order</label>
        <input type="number" className={inputClass} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })} />
      </div>
      <div>
        <label className="text-xs font-medium mb-1 block">Demo URL</label>
        <input className={inputClass} value={form.demo_url} onChange={(e) => setForm({ ...form, demo_url: e.target.value })} />
      </div>
      <div>
        <label className="text-xs font-medium mb-1 block">GitHub URL</label>
        <input className={inputClass} value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
      </div>
    </div>
  );
};

export default AdminProjects;
