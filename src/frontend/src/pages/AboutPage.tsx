import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Edit2,
  ExternalLink,
  Instagram,
  Loader2,
  Mail,
  Music2,
  Twitter,
  Youtube,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGetSiteAbout,
  useGetSiteSocialLinks,
  useIsAdmin,
  useUpdateSiteAbout,
} from "../hooks/useQueries";

const platformIcon: Record<string, React.ReactNode> = {
  instagram: <Instagram className="h-5 w-5" />,
  youtube: <Youtube className="h-5 w-5" />,
  tiktok: <Music2 className="h-5 w-5" />,
  twitter: <Twitter className="h-5 w-5" />,
  x: <Twitter className="h-5 w-5" />,
  email: <Mail className="h-5 w-5" />,
};

const DEFAULT_ABOUT = `moazine is a kpop-focused zine dedicated to the art, stories, and struggles behind the groups we love.

We cover TOMORROW X TOGETHER (TXT) and other kpop acts — their music, concepts, industry challenges, fandom dynamics, and the very real pressures that come with being a 4th and 5th generation idol.

TXT (투모로우바이투게더) debuted under BIGHIT Music in 2019. The five members — Yeonjun, Soobin, Beomgyu, Taehyun, and Huening Kai — have carved out a space unlike any other group, exploring dark, surreal themes through their "The World" universe. But beneath the artistry lies an industry rife with mental health strain, parasocial pressures, military enlistment anxieties, and the cost of perfection.

We also spotlight other groups navigating these same realities — from the creative freedom fights to the toxic fan culture debates, contract disputes, and the emotional labor of sustaining an idol career across years.

This zine exists to hold space for those conversations honestly, critically, and with love for the artists.`;

export default function AboutPage() {
  const { data: aboutText, isLoading } = useGetSiteAbout();
  const { data: socialLinks = [] } = useGetSiteSocialLinks();
  const { data: isAdmin } = useIsAdmin();
  const updateAbout = useUpdateSiteAbout();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");

  const displayText = aboutText || DEFAULT_ABOUT;

  const startEdit = () => {
    setEditText(displayText);
    setEditing(true);
  };

  const save = async () => {
    try {
      await updateAbout.mutateAsync(editText);
      toast.success("About text updated");
      setEditing(false);
    } catch {
      toast.error("Failed to save");
    }
  };

  const defaultSocialLinks = [
    {
      platform: "instagram",
      url: "https://www.instagram.com/hna.zip?igsh=MWswdjB0bjExMW8x",
    },
    {
      platform: "youtube",
      url: "https://youtube.com/@moaincrisis?si=tBGVH6C-h4fkIsOy",
    },
  ];

  const displaySocials =
    socialLinks.length > 0 ? socialLinks : defaultSocialLinks;

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-12">
          <p className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-3">
            About
          </p>
          <h1 className="font-display text-5xl md:text-7xl text-primary leading-none">
            moazine
          </h1>
          <div className="w-16 h-px bg-primary mt-6" />
        </div>

        <section className="mb-12" data-ocid="about.section">
          {isLoading ? (
            <div className="space-y-3" data-ocid="about.loading_state">
              <Skeleton className="h-4 w-full bg-muted" />
              <Skeleton className="h-4 w-5/6 bg-muted" />
              <Skeleton className="h-4 w-4/6 bg-muted" />
            </div>
          ) : editing ? (
            <div className="space-y-3">
              <Textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="bg-muted border-border text-foreground min-h-[200px] leading-relaxed"
                data-ocid="about.textarea"
              />
              <div className="flex gap-3">
                <Button
                  onClick={save}
                  disabled={updateAbout.isPending}
                  className="bg-primary text-primary-foreground"
                  data-ocid="about.save_button"
                >
                  {updateAbout.isPending && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  Save
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setEditing(false)}
                  data-ocid="about.cancel_button"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {displayText.split("\n\n").map((para) => (
                <p
                  key={para.slice(0, 40)}
                  className="text-foreground/80 leading-relaxed"
                >
                  {para}
                </p>
              ))}
              {isAdmin && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={startEdit}
                  className="border-border mt-4"
                  data-ocid="about.edit_button"
                >
                  <Edit2 className="h-3 w-3 mr-2" /> Edit
                </Button>
              )}
            </div>
          )}
        </section>

        <section data-ocid="about.section">
          <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">
            Connect
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {displaySocials.map((link) => (
              <a
                key={`${link.platform}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 border border-border hover:border-primary hover:text-primary transition-all group"
                data-ocid="about.link"
              >
                <span className="text-muted-foreground group-hover:text-primary transition-colors">
                  {platformIcon[link.platform.toLowerCase()] ?? (
                    <ExternalLink className="h-5 w-5" />
                  )}
                </span>
                <span className="font-heading text-sm capitalize">
                  {link.platform}
                </span>
              </a>
            ))}
          </div>
        </section>
      </motion.div>
    </div>
  );
}
