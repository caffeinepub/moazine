import { Button } from "@/components/ui/button";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useFileUpload } from "../hooks/useFileUpload";

interface FileBlobEntry {
  blobId: string;
  fileName: string;
  fileType: string;
}

interface FlipBookViewerProps {
  files: FileBlobEntry[];
}

function BlobImage({ blobId, alt }: { blobId: string; alt: string }) {
  const { getBlobUrl } = useFileUpload();
  const [url, setUrl] = useState("");

  // biome-ignore lint/correctness/useExhaustiveDependencies: getBlobUrl identity changes each render
  useEffect(() => {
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
      <div className="w-full h-full bg-muted animate-pulse flex items-center justify-center">
        <BookOpen className="h-8 w-8 text-muted-foreground" />
      </div>
    );
  return <img src={url} alt={alt} className="w-full h-full object-contain" />;
}

export default function FlipBookViewer({ files }: FlipBookViewerProps) {
  const imageFiles = files.filter(
    (f) =>
      f.fileType.startsWith("image/") ||
      f.fileName.match(/\.(jpg|jpeg|png|gif|webp)$/i),
  );

  const [spread, setSpread] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");

  const totalPages = imageFiles.length;
  const leftPage = imageFiles[spread];
  const rightPage = imageFiles[spread + 1];

  const canPrev = spread > 0;
  const canNext = spread + 2 < totalPages;

  const goNext = () => {
    if (canNext) {
      setDir("next");
      setSpread((s) => s + 2);
    }
  };
  const goPrev = () => {
    if (canPrev) {
      setDir("prev");
      setSpread((s) => Math.max(0, s - 2));
    }
  };

  if (totalPages === 0) {
    return (
      <div className="flex items-center justify-center h-48 border border-dashed border-border text-muted-foreground">
        <BookOpen className="h-8 w-8 mr-2" />
        <span className="font-heading text-sm">
          No image pages in this issue
        </span>
      </div>
    );
  }

  return (
    <section
      className="flex flex-col items-center gap-4"
      aria-label="Flip book viewer"
      data-ocid="zine.editor"
    >
      <div className="relative w-full max-w-4xl">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={spread}
            initial={{ opacity: 0, x: dir === "next" ? 40 : -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir === "next" ? -40 : 40 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex"
          >
            <div
              className="flex-1 aspect-[3/4] border border-border bg-card shadow-[4px_4px_0_0_oklch(0.25_0.02_85)] overflow-hidden"
              style={{ borderRight: "none" }}
            >
              {leftPage ? (
                <BlobImage
                  blobId={leftPage.blobId}
                  alt={`Page ${spread + 1}`}
                />
              ) : (
                <div className="w-full h-full bg-card" />
              )}
            </div>
            <div className="w-2 bg-border flex-shrink-0 shadow-inner" />
            <div
              className="flex-1 aspect-[3/4] border border-border bg-card shadow-[-4px_4px_0_0_oklch(0.25_0.02_85)] overflow-hidden"
              style={{ borderLeft: "none" }}
            >
              {rightPage ? (
                <BlobImage
                  blobId={rightPage.blobId}
                  alt={`Page ${spread + 2}`}
                />
              ) : (
                <div className="w-full h-full bg-card flex items-center justify-center">
                  <p className="text-muted-foreground text-xs">— end —</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-6">
        <Button
          variant="outline"
          size="sm"
          onClick={goPrev}
          disabled={!canPrev}
          className="border-border"
          data-ocid="zine.button"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Prev
        </Button>
        <span className="text-muted-foreground text-xs font-heading tracking-widest">
          {spread + 1}–{Math.min(spread + 2, totalPages)} / {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={goNext}
          disabled={!canNext}
          className="border-border"
          data-ocid="zine.button"
        >
          Next <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </section>
  );
}
