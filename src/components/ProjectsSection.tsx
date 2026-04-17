import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Github } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import project1 from "@/assets/project-1.jpg";
import project2 from "@/assets/project-2.jpg";
import project3 from "@/assets/project-3.jpg";

const fallbackImages: Record<number, string> = { 0: project1, 1: project2, 2: project3 };

interface DBProject {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  tags: string[] | null;
  demo_url: string | null;
  github_url: string | null;
  sort_order: number | null;
}

const ProjectsSection = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const [projects, setProjects] = useState<DBProject[]>([]);
  const [filters, setFilters] = useState<string[]>(["All"]);

  useEffect(() => {
    const fetchProjects = async () => {
      const { data } = await supabase
        .from("projects")
        .select("*")
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) {
        setProjects(data);
        const allTags = new Set<string>();
        data.forEach((p) => (p.tags || []).forEach((t) => allTags.add(t)));
        setFilters(["All", ...Array.from(allTags)]);
      }
    };
    fetchProjects();
  }, []);

  const filtered = activeFilter === "All"
    ? projects
    : projects.filter((p) => (p.tags || []).includes(activeFilter));

  return (
    <section id="projects" className="section-padding relative z-10">
      <div className="container mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-4">
            My <span className="gradient-text">Projects</span>
          </h2>
          <p className="text-muted-foreground text-center max-w-md mx-auto mb-8 text-xs sm:text-sm">
            A selection of my recent work
          </p>
        </motion.div>

        {/* Filter */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8 sm:mb-12 px-2">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 sm:px-5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                activeFilter === f
                  ? "bg-primary text-primary-foreground glow-border"
                  : "bg-secondary text-secondary-foreground hover:bg-primary/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Project cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                className="glass rounded-2xl overflow-hidden group hover:glow-border transition-shadow"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={project.image_url || fallbackImages[idx] || project1}
                    alt={project.title}
                    loading="lazy"
                    width={800}
                    height={600}
                    className="w-full h-44 sm:h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    {project.demo_url && (
                      <a href={project.demo_url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-primary text-primary-foreground hover:opacity-80" aria-label="Live demo">
                        <ExternalLink size={18} />
                      </a>
                    )}
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="p-3 rounded-full bg-secondary text-secondary-foreground hover:opacity-80" aria-label="GitHub">
                        <Github size={18} />
                      </a>
                    )}
                  </div>
                </div>
                <div className="p-4 sm:p-6">
                  <h3 className="font-semibold text-base sm:text-lg mb-2">{project.title}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-4 leading-relaxed">{project.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {(project.tags || []).map((tag) => (
                      <span key={tag} className="text-xs font-mono px-3 py-1 rounded-full bg-primary/10 text-primary">
                        {tag}
                      </span>
                    ))}
                  </div>
                  {/* Mobile-friendly action buttons */}
                  <div className="flex gap-3 mt-4 sm:hidden">
                    {project.demo_url && (
                      <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium"
                      >
                        <ExternalLink size={14} />
                        Live Demo
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium"
                      >
                        <Github size={14} />
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
