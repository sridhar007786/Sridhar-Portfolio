import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Testimonial {
  id: string;
  name: string;
  role: string | null;
  company: string | null;
  content: string;
  rating: number;
}

const fallbackTestimonials: Testimonial[] = [
  { id: "1", name: "Priya Sharma", role: "Startup Founder", company: null, content: "Sridhar built our company website from scratch and exceeded all expectations. The design is stunning and the code is rock solid.", rating: 5 },
  { id: "2", name: "Rahul Mehta", role: "Small Business Owner", company: null, content: "Incredible attention to detail. He fixed all the bugs on our site within hours and even improved performance. Highly recommend!", rating: 5 },
  { id: "3", name: "Ananya Reddy", role: "Marketing Manager", company: null, content: "Working with Sridhar was a breeze. He understood our requirements perfectly and delivered a responsive site that our clients love.", rating: 5 },
];

const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(fallbackTestimonials);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("testimonials").select("id, name, role, company, content, rating").order("sort_order");
      if (data && data.length > 0) setTestimonials(data);
    };
    fetch();
  }, []);

  return (
    <section id="testimonials" className="section-padding relative z-10">
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Client <span className="gradient-text">Reviews</span>
          </h2>
          <p className="text-muted-foreground text-center max-w-md mx-auto mb-12 text-sm">
            What people say about my work
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="glass rounded-2xl p-8 relative hover:glow-border transition-shadow"
            >
              <Quote size={32} className="text-primary/20 absolute top-6 right-6" />
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} size={14} className="fill-primary text-primary" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 italic">
                "{t.content}"
              </p>
              <div>
                <p className="font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t.role}{t.company ? ` @ ${t.company}` : ""}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
