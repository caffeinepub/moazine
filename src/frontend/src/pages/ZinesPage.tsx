import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { BookOpen, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ZineIssue } from "../backend";
import UploadModal from "../components/UploadModal";
import { useFileUpload } from "../hooks/useFileUpload";
import { useCreateIssue, useIsAdmin, useListIssues } from "../hooks/useQueries";

const SAMPLE_ISSUES: ZineIssue[] = [
  {
    id: BigInt(1),
    title: "STATIC — Issue 01",
    description:
      "Our debut issue. Cut-and-paste manifestos, underground photography, and hand-typed poetry from seven contributors across three cities.",
    coverBlobId: "",
    fileBlobIds: [],
    artistLinks: [
      { name: "@rawvision", url: "https://instagram.com" },
      { name: "@thetypewriter", url: "https://twitter.com" },
    ],
    socialPostLinks: [
      { label: "Launch announcement", url: "https://instagram.com" },
    ],
    createdAt: BigInt(Date.now() - 7 * 24 * 60 * 60 * 1000),
  },
  {
    id: BigInt(2),
    title: "FLUX — Issue 02",
    description:
      "Identity, belonging, and the cities we leave behind. A visual essay with risograph prints and handwritten letters.",
    coverBlobId: "",
    fileBlobIds: [],
    artistLinks: [{ name: "@fluxcollective", url: "https://instagram.com" }],
    socialPostLinks: [],
    createdAt: BigInt(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
  {
    id: BigInt(3),
    title: "VOID — Issue 03",
    description:
      "Silence, noise, and everything between. Contributions from musicians, visual artists, and writers on the theme of absence.",
    coverBlobId: "",
    fileBlobIds: [],
    artistLinks: [],
    socialPostLinks: [{ label: "Preview reel", url: "https://youtube.com" }],
    createdAt: BigInt(Date.now()),
  },
];

function CoverImage({
  blobId,
  fallbackSrc,
  title,
}: { blobId: string; fallbackSrc: string; title: string }) {
  const { getBlobUrl } = useFileUpload();
  const [url, setUrl] = useState(fallbackSrc);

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
    return (
      <div className="w-full aspect-square bg-muted flex items-center justify-center">
        <BookOpen className="h-8 w-8 text-muted-foreground" />
      </div>
    );
  return (
    <img src={url} alt={title} className="w-full aspect-square object-cover" />
  );
}

const COVER_FALLBACKS = [
  "/assets/generated/zine-cover-1.dim_600x600.jpg",
  "/assets/generated/zine-cover-2.dim_600x600.jpg",
  "/assets/generated/zine-cover-3.dim_600x600.jpg",
];

export default function ZinesPage() {
  const { data: issues = [], isLoading } = useListIssues();
  const { data: isAdmin } = useIsAdmin();
  const createIssue = useCreateIssue();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [seeded, setSeeded] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: createIssue.mutateAsync is stable
  useEffect(() => {
    if (!isAdmin || issues.length > 0 || seeded || isLoading) return;
    setSeeded(true);
    const seedSamples = async () => {
      for (const sample of SAMPLE_ISSUES) {
        await createIssue.mutateAsync(sample).catch(() => {});
      }
    };
    seedSamples();
  }, [isAdmin, issues.length, seeded, isLoading]);

  const displayIssues = issues.length > 0 ? issues : SAMPLE_ISSUES;
  const sorted = [...displayIssues].sort(
    (a, b) => Number(b.createdAt) - Number(a.createdAt),
  );

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="flex items-start justify-between mb-12">
        <div>
          <p className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-2">
            Archive
          </p>
          <h1 className="font-display text-5xl md:text-7xl text-foreground leading-none">
            Zines
          </h1>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setUploadOpen(true)}
            className="bg-primary text-primary-foreground mt-4"
            data-ocid="zines.open_modal_button"
          >
            <Plus className="h-4 w-4 mr-2" /> New Issue
          </Button>
        )}
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          data-ocid="zines.loading_state"
        >
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square bg-muted" />
              <Skeleton className="h-4 w-2/3 bg-muted" />
            </div>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div
          className="text-center py-24 border border-dashed border-border"
          data-ocid="zines.empty_state"
        >
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="font-heading text-sm text-muted-foreground tracking-widest uppercase">
            No issues yet
          </p>
          {isAdmin && (
            <Button
              onClick={() => setUploadOpen(true)}
              className="mt-6 bg-primary text-primary-foreground"
              data-ocid="zines.primary_button"
            >
              <Plus className="h-4 w-4 mr-2" /> Upload First Issue
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {sorted.map((issue, i) => (
            <motion.div
              key={issue.id.toString()}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              data-ocid={`zines.item.${i + 1}`}
            >
              <div className="zine-border zine-card-hover bg-card overflow-hidden">
                <CoverImage
                  blobId={issue.coverBlobId}
                  fallbackSrc={COVER_FALLBACKS[i % COVER_FALLBACKS.length]}
                  title={issue.title}
                />
                <div className="p-5">
                  <p className="font-heading text-[10px] tracking-[0.25em] uppercase text-muted-foreground mb-2">
                    {new Date(Number(issue.createdAt)).toLocaleDateString(
                      "en-US",
                      { year: "numeric", month: "long" },
                    )}
                  </p>
                  <h2 className="font-display text-2xl text-foreground mb-2">
                    {issue.title}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
                    {issue.description}
                  </p>
                  <Link
                    to="/zines/$id"
                    params={{ id: issue.id.toString() }}
                    className="inline-flex items-center gap-2 text-xs font-heading tracking-widest uppercase text-primary hover:underline"
                    data-ocid="zines.link"
                  >
                    Read Issue <BookOpen className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
