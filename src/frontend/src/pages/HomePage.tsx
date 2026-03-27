import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ExternalLink,
  Instagram,
  Mail,
  Music2,
  Twitter,
  Youtube,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useFileUpload } from "../hooks/useFileUpload";
import { useGetSiteSocialLinks, useListIssues } from "../hooks/useQueries";

const platformIcon: Record<string, React.ReactNode> = {
  instagram: <Instagram className="h-5 w-5" />,
  youtube: <Youtube className="h-5 w-5" />,
  tiktok: <Music2 className="h-5 w-5" />,
  twitter: <Twitter className="h-5 w-5" />,
  x: <Twitter className="h-5 w-5" />,
  email: <Mail className="h-5 w-5" />,
};

function CoverImage({ blobId, title }: { blobId: string; title: string }) {
  const { getBlobUrl } = useFileUpload();
  const [url, setUrl] = useState("");

  // biome-ignore lint/correctness/useExhaustiveDependencies: getBlobUrl identity changes each render
  useEffect(() => {
    if (!blobId) return;
    let cancelled = false;
    getBlobUrl(blobId).then((u) => {
      if (!cancelled) setUrl(u);
    });
    return () => {
      cancelled = true;
    };
  }, [blobId]);

  if (!url)
    return <div className="w-full aspect-square bg-muted animate-pulse" />;
  return (
    <img src={url} alt={title} className="w-full aspect-square object-cover" />
  );
}

const DEFAULT_SOCIALS = [
  {
    platform: "instagram",
    url: "https://www.instagram.com/hna.zip?igsh=MWswdjB0bjExMW8x",
  },
  {
    platform: "youtube",
    url: "https://youtube.com/@moaincrisis?si=tBGVH6C-h4fkIsOy",
  },
];

export default function HomePage() {
  const { data: issues = [], isLoading: issuesLoading } = useListIssues();
  const { data: socialLinks = [] } = useGetSiteSocialLinks();

  const allSocialPosts = issues.flatMap((issue) =>
    issue.socialPostLinks.map((l) => ({ ...l, issueName: issue.title })),
  );

  const featured = [...issues]
    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    .slice(0, 3);

  const displaySocials = socialLinks.length > 0 ? socialLinks : DEFAULT_SOCIALS;

  return (
    <div>
      <section
        className="relative min-h-[70vh] flex items-center justify-center overflow-hidden grain-overlay"
        data-ocid="home.section"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-bg.dim_1600x800.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-background/60" />
        <div className="relative z-10 text-center px-4">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="font-display text-[clamp(4rem,14vw,10rem)] leading-none tracking-tight text-foreground drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
          >
            moazine
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="font-heading text-sm tracking-[0.3em] uppercase text-muted-foreground mt-4 max-w-sm mx-auto"
          >
            kpop · art & culture zine
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-8 flex items-center justify-center gap-4"
          >
            <Button
              asChild
              className="bg-primary text-primary-foreground"
              data-ocid="home.primary_button"
            >
              <Link to="/zines">Browse Issues</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-border"
              data-ocid="home.secondary_button"
            >
              <Link to="/about">About</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {displaySocials.length > 0 && (
        <section
          className="container mx-auto px-4 py-16"
          data-ocid="home.section"
        >
          <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-8">
            Find Us Online
          </h2>
          <div className="flex flex-wrap gap-3">
            {displaySocials.map((link, i) => (
              <motion.a
                key={`${link.platform}-${i}`}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-center gap-2 px-4 py-2 border border-border hover:border-primary hover:text-primary transition-all text-sm font-heading tracking-wide zine-card-hover"
                data-ocid="home.link"
              >
                {platformIcon[link.platform.toLowerCase()] ?? (
                  <ExternalLink className="h-4 w-4" />
                )}
                <span className="capitalize">{link.platform}</span>
              </motion.a>
            ))}
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 py-8" data-ocid="home.section">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground">
            Latest Issues
          </h2>
          <Link
            to="/zines"
            className="text-xs text-primary hover:underline flex items-center gap-1 font-heading tracking-wide"
            data-ocid="home.link"
          >
            All Issues <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {issuesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-square bg-muted" />
            ))}
          </div>
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {featured.map((issue, i) => (
              <motion.div
                key={issue.id.toString()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link
                  to="/zines/$id"
                  params={{ id: issue.id.toString() }}
                  data-ocid={`home.item.${i + 1}`}
                >
                  <div className="zine-border zine-card-hover bg-card overflow-hidden group">
                    {issue.coverBlobId ? (
                      <CoverImage
                        blobId={issue.coverBlobId}
                        title={issue.title}
                      />
                    ) : (
                      <div className="aspect-square bg-muted flex items-center justify-center">
                        <span className="font-display text-4xl text-muted-foreground">
                          #{i + 1}
                        </span>
                      </div>
                    )}
                    <div className="p-4">
                      <p className="font-heading text-xs tracking-widest uppercase text-muted-foreground mb-1">
                        Issue {i + 1}
                      </p>
                      <h3 className="font-display text-xl text-foreground">
                        {issue.title}
                      </h3>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div
            className="text-center py-16 border border-dashed border-border"
            data-ocid="home.empty_state"
          >
            <p className="text-muted-foreground font-heading text-sm">
              No issues published yet.
            </p>
            <Button
              asChild
              variant="outline"
              className="mt-4 border-border"
              data-ocid="home.button"
            >
              <Link to="/zines">Go to Zines</Link>
            </Button>
          </div>
        )}
      </section>

      {allSocialPosts.length > 0 && (
        <section
          className="container mx-auto px-4 py-8 pb-16"
          data-ocid="home.section"
        >
          <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">
            Posts & Links
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {allSocialPosts.map((post, i) => (
              <motion.a
                key={`${post.label}-${post.url}-${i}`}
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 p-4 border border-border hover:border-primary transition-all group"
                data-ocid={`home.item.${i + 1}`}
              >
                <ExternalLink className="h-4 w-4 mt-0.5 text-muted-foreground group-hover:text-primary flex-shrink-0" />
                <div>
                  <p className="text-sm font-heading text-foreground group-hover:text-primary transition-colors">
                    {post.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {post.issueName}
                  </p>
                </div>
              </motion.a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
