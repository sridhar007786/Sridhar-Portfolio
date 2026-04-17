import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";
import { User, FolderKanban, MessageSquare, LogOut, Menu, X, ExternalLink, Sparkles, Star, Briefcase } from "lucide-react";
import AdminProfile from "@/components/admin/AdminProfile";
import AdminProjects from "@/components/admin/AdminProjects";
import AdminMessages from "@/components/admin/AdminMessages";
import AdminSkills from "@/components/admin/AdminSkills";
import AdminTestimonials from "@/components/admin/AdminTestimonials";
import AdminServices from "@/components/admin/AdminServices";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "services", label: "Services", icon: Briefcase },
  { id: "testimonials", label: "Testimonials", icon: Star },
  { id: "messages", label: "Messages", icon: MessageSquare },
] as const;

type TabId = (typeof tabs)[number]["id"];

const Admin = () => {
  const { user, loading, isAdmin, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="glass rounded-2xl p-8 text-center max-w-md">
          <h2 className="text-xl font-bold mb-2">Access Denied</h2>
          <p className="text-sm text-muted-foreground mb-4">You don't have admin privileges.</p>
          <button onClick={signOut} className="text-sm text-primary hover:underline">Sign out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="glass sticky top-0 z-40 border-b border-border">
        <div className="container mx-auto flex items-center justify-between py-3 px-4">
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-sm font-medium transition-colors"
            >
              <ExternalLink size={14} />
              <span className="hidden sm:inline">View Site</span>
            </a>
            <span className="font-bold gradient-text text-lg">Admin Panel</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:block">{user.email}</span>
            <button onClick={signOut} className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors" aria-label="Sign out">
              <LogOut size={18} />
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg hover:bg-secondary md:hidden" aria-label="Menu">
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto flex flex-col md:flex-row gap-0 md:gap-6 px-4 py-6">
        <aside className={`md:w-56 shrink-0 ${mobileMenuOpen ? "block" : "hidden"} md:block`}>
          <nav className="glass rounded-xl p-2 space-y-1 mb-4 md:mb-0 md:sticky md:top-20">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        <motion.main key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex-1 min-w-0">
          {activeTab === "profile" && <AdminProfile />}
          {activeTab === "projects" && <AdminProjects />}
          {activeTab === "skills" && <AdminSkills />}
          {activeTab === "services" && <AdminServices />}
          {activeTab === "testimonials" && <AdminTestimonials />}
          {activeTab === "messages" && <AdminMessages />}
        </motion.main>
      </div>
    </div>
  );
};

export default Admin;
