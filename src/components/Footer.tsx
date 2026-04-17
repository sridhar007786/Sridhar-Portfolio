import { Heart } from "lucide-react";

const Footer = () => (
  <footer className="relative z-10 border-t border-border py-8 text-center">
    <p className="text-sm text-muted-foreground flex items-center justify-center gap-1">
      © {new Date().getFullYear()} Sridhar. Made with <Heart size={14} className="text-primary fill-primary" /> and React
    </p>
  </footer>
);

export default Footer;
