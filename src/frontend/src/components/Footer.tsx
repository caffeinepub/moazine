import { Link } from "@tanstack/react-router";
import { Instagram, Mail, Music2, Twitter, Youtube } from "lucide-react";
import { useGetSiteSocialLinks } from "../hooks/useQueries";

const platformIcon: Record<string, React.ReactNode> = {
  instagram: <Instagram className="h-4 w-4" />,
  youtube: <Youtube className="h-4 w-4" />,
  tiktok: <Music2 className="h-4 w-4" />,
  twitter: <Twitter className="h-4 w-4" />,
  x: <Twitter className="h-4 w-4" />,
  email: <Mail className="h-4 w-4" />,
};

export default function Footer() {
  const { data: socialLinks = [] } = useGetSiteSocialLinks();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border mt-16">
      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <span className="font-display text-2xl text-primary">moazine</span>
            <p className="text-muted-foreground text-xs mt-1 tracking-widest uppercase">
              underground collective
            </p>
          </div>
          {socialLinks.length > 0 && (
            <div className="flex items-center gap-3">
              {socialLinks.map((link) => (
                <a
                  key={`${link.platform}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.platform}
                  className="p-2 border border-border hover:border-primary hover:text-primary transition-colors"
                  data-ocid="nav.link"
                >
                  {platformIcon[link.platform.toLowerCase()] ?? (
                    <Mail className="h-4 w-4" />
                  )}
                </a>
              ))}
            </div>
          )}
          <div className="text-center md:text-right">
            <Link
              to="/zines"
              className="text-xs text-muted-foreground tracking-widest uppercase hover:text-primary transition-colors"
            >
              Browse Zines
            </Link>
            <p className="text-xs text-muted-foreground mt-2">
              &copy; {year}.{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Built with love using caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
