import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

interface Skill {
  id: string;
  name: string;
  proficiency: number;
  category: string;
}

const fallbackSkills = [
  { id: "1", name: "HTML", proficiency: 95, category: "Frontend" },
  { id: "2", name: "CSS", proficiency: 90, category: "Frontend" },
  { id: "3", name: "JavaScript", proficiency: 85, category: "Frontend" },
  { id: "4", name: "React", proficiency: 80, category: "Frontend" },
  { id: "5", name: "Bootstrap", proficiency: 85, category: "Frontend" },
  { id: "6", name: "TypeScript", proficiency: 70, category: "Frontend" },
];

const SkillsSection = () => {
  const [skills, setSkills] = useState<Skill[]>(fallbackSkills);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("skills").select("id, name, proficiency, category").order("sort_order");
      if (data && data.length > 0) setSkills(data);
    };
    fetch();
  }, []);

  return (
    <section id="skills" className="section-padding relative z-10">
      <div className="container mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            My <span className="gradient-text">Skills</span>
          </h2>
          <p className="text-muted-foreground text-center max-w-md mx-auto mb-12 text-sm">
            Technologies I work with
          </p>
        </motion.div>

        <div className="space-y-6">
          {skills.map((skill, i) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <div className="flex justify-between mb-2">
                <span className="font-medium text-sm">{skill.name}</span>
                <span className="text-sm text-muted-foreground font-mono">{skill.proficiency}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${skill.proficiency}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 + 0.3, duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))` }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
