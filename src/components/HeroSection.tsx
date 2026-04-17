import { motion } from "framer-motion";
import { ArrowDown, Briefcase, FolderOpen, Download, User } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

const HeroSection = () => {
  const { profile } = useProfile();
  const name = profile?.display_name || "Sridhar";
  const tagline = profile?.tagline || "Web Developer & Creative Thinker";

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center section-padding overflow-hidden">
      <div className="container mx-auto text-center relative z-10">
        {/* Profile Photo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-6 flex justify-center"
        >
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-4 border-primary/30 glow-border">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-secondary flex items-center justify-center">
                <User size={48} className="text-muted-foreground" />
              </div>
            )}
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-primary font-mono text-sm md:text-base mb-4"
        >
          Hello, I'm
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold mb-4 glow-text gradient-text"
        >
          {name}
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-light text-muted-foreground mb-6"
        >
          {tagline}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-muted-foreground max-w-lg mx-auto mb-8 sm:mb-10 text-xs sm:text-sm md:text-base px-4"
        >
          I craft beautiful, performant, and accessible web experiences that bring ideas to life.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="#contact"
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 rounded-full bg-primary text-primary-foreground text-sm sm:text-base font-medium hover:opacity-90 transition-opacity glow-border w-full sm:w-auto justify-center"
          >
            <Briefcase size={18} />
            Hire Me
          </a>
          <a
            href="#projects"
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 rounded-full border border-border text-foreground text-sm sm:text-base font-medium hover:bg-secondary transition-colors w-full sm:w-auto justify-center"
          >
            <FolderOpen size={18} />
            View Projects
          </a>
          {profile?.resume_url && (
            <a
              href={profile.resume_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 rounded-full border border-primary/30 text-primary text-sm sm:text-base font-medium hover:bg-primary/10 transition-colors w-full sm:w-auto justify-center"
            >
              <Download size={18} />
              View CV
            </a>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="mt-16"
        >
          <a href="#about" className="inline-block animate-bounce text-muted-foreground hover:text-primary transition-colors">
            <ArrowDown size={24} />
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
