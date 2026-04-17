import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Save, Upload, User } from "lucide-react";

const AdminProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const resumeRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    display_name: "",
    tagline: "",
    bio: "",
    email: "",
    phone: "",
    location: "",
    github_url: "",
    linkedin_url: "",
    twitter_url: "",
    instagram_url: "",
    resume_url: "",
    avatar_url: "",
  });

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setForm({
          display_name: data.display_name || "",
          tagline: data.tagline || "",
          bio: data.bio || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          github_url: data.github_url || "",
          linkedin_url: data.linkedin_url || "",
          twitter_url: data.twitter_url || "",
          instagram_url: data.instagram_url || "",
          resume_url: data.resume_url || "",
          avatar_url: data.avatar_url || "",
        });
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/avatar.${ext}`;

    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true });

    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
    const avatar_url = urlData.publicUrl + "?t=" + Date.now();
    setForm((f) => ({ ...f, avatar_url }));
    setUploading(false);
    toast({ title: "Avatar uploaded!" });
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingResume(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/resume.${ext}`;

    const { error } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true });

    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploadingResume(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
    const resume_url = urlData.publicUrl + "?t=" + Date.now();
    setForm((f) => ({ ...f, resume_url }));
    setUploadingResume(false);
    toast({ title: "Resume uploaded!" });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update(form)
      .eq("user_id", user.id);
    setSaving(false);
    if (error) {
      toast({ title: "Error saving profile", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Profile updated!" });
    }
  };

  const inputClass =
    "w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 transition";

  if (loading) return <div className="text-muted-foreground text-sm">Loading profile...</div>;

  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="text-xl font-bold mb-6">Profile Settings</h2>
      <form onSubmit={handleSave} className="space-y-5">
        {/* Avatar Upload */}
        <div className="flex items-center gap-5">
          <div className="relative w-20 h-20 rounded-full overflow-hidden bg-secondary flex items-center justify-center shrink-0">
            {form.avatar_url ? (
              <img src={form.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User size={32} className="text-muted-foreground" />
            )}
          </div>
          <div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-sm font-medium hover:bg-primary/10 transition-colors disabled:opacity-50"
            >
              <Upload size={14} />
              {uploading ? "Uploading..." : "Upload Photo"}
            </button>
            <p className="text-xs text-muted-foreground mt-1">JPG, PNG. Max 2MB.</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Display Name</label>
            <input className={inputClass} value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Tagline</label>
            <input className={inputClass} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Web Developer" />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Bio</label>
          <textarea rows={4} className={`${inputClass} resize-none`} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="A short bio about yourself..." />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-1 block">Email</label>
            <input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Phone</label>
            <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Location</label>
          <input className={inputClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Resume / CV</label>
          <div className="flex items-center gap-3">
            {form.resume_url && (
              <a href={form.resume_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline truncate max-w-[200px]">
                View current CV
              </a>
            )}
            <input
              ref={resumeRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={handleResumeUpload}
            />
            <button
              type="button"
              onClick={() => resumeRef.current?.click()}
              disabled={uploadingResume}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-sm font-medium hover:bg-primary/10 transition-colors disabled:opacity-50"
            >
              <Upload size={14} />
              {uploadingResume ? "Uploading..." : "Upload PDF"}
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX. Max 5MB.</p>
        </div>

        <h3 className="text-lg font-semibold pt-2">Social Links</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-1 block">GitHub</label>
            <input className={inputClass} value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">LinkedIn</label>
            <input className={inputClass} value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Twitter</label>
            <input className={inputClass} value={form.twitter_url} onChange={(e) => setForm({ ...form, twitter_url: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Instagram</label>
            <input className={inputClass} value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
};

export default AdminProfile;
