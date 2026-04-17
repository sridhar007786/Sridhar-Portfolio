import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Globe, Bug, Smartphone, Code, Palette, Zap, Layout, Server, Shield, Search, Settings, Monitor, LucideIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const iconMap: Record<string, LucideIcon> = {
  Globe, Bug, Smartphone, Code, Palette, Zap, Layout, Server, Shield, Search, Settings, Monitor,
};

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string;
}

const fallbackServices: Service[] = [
  { id: "1", title: "Website Development", description: "Custom-built, high-performance websites tailored to your brand and business goals.", icon: "Globe" },
  { id: "2", title: "Bug Fixing", description: "Quick diagnosis and resolution of bugs, ensuring your site runs smoothly and reliably.", icon: "Bug" },
  { id: "3", title: "Responsive Design", description: "Pixel-perfect layouts that look amazing on every device — mobile, tablet, and desktop.", icon: "Smartphone" },
];

const ServicesSection = () => {
  const [services, setServices] = useState<Service[]>(fallbackServices);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("services").select("id, title, description, icon").order("sort_order");
      if (data && data.length > 0) setServices(data);
    };
    fetch();
  }, []);

  return (
    <section id="services" className="section-padding relative z-10">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            My <span className="gradient-text">Services</span>
          </h2>
          <p className="text-muted-foreground text-center max-w-md mx-auto mb-12 text-sm">
            What I can do for you
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((s, i) => {
            const Icon = iconMap[s.icon] || Code;
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className="glass rounded-2xl p-8 text-center hover:glow-border transition-shadow group"
              >
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon size={28} />
                </div>
                <h3 className="font-semibold text-lg mb-3">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
