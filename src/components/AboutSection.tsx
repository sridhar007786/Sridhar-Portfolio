import { motion } from "framer-motion";
import { Download, Code, Palette, Zap } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

const highlights = [
  { icon: Code, label: "Clean Code" },
  { icon: Palette, label: "UI/UX Focus" },
  { icon: Zap, label: "Fast Delivery" },
];

const AboutSection = () => {
  const { profile } = useProfile();

  const bioText = profile?.bio || "I'm a passionate freelance web developer with a keen eye for modern design and clean code. I specialize in building responsive, user-friendly web applications using the latest technologies.";
  const resumeUrl = profile?.resume_url;

  return (
    <section id="about" className="section-padding relative z-10">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            About <span className="gradient-text">Me</span>
          </h2>
          <p className="text-muted-foreground text-center max-w-md mx-auto mb-12 text-sm">
            Get to know me a little better
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass rounded-2xl p-5 sm:p-8 glow-border"
          >
            <p className="text-muted-foreground leading-relaxed mb-8 whitespace-pre-line">
              {bioText}
            </p>
            {resumeUrl && (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              >
                <Download size={18} />
                View CV
              </a>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid gap-6"
          >
            {highlights.map(({ icon: Icon, label }, i) => (
              <div
                key={label}
                className="glass rounded-xl p-6 flex items-center gap-4 hover:glow-border transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                  <Icon size={24} />
                </div>
                <div>
                  <h3 className="font-semibold">{label}</h3>
                  <p className="text-sm text-muted-foreground">
                    {i === 0 && "Writing maintainable, scalable code"}
                    {i === 1 && "Designing intuitive user experiences"}
                    {i === 2 && "Delivering projects on schedule"}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
