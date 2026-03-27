import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Download,
  Edit2,
  ExternalLink,
  FileText,
  Loader2,
  Play,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import FlipBookViewer from "../components/FlipBookViewer";
import UploadModal from "../components/UploadModal";
import { useFileUpload } from "../hooks/useFileUpload";
import { useDeleteIssue, useGetIssue, useIsAdmin } from "../hooks/useQueries";

function BlobVideo({ blobId, fileName }: { blobId: string; fileName: string }) {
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
  if (!url) return <div className="w-full h-40 bg-muted animate-pulse" />;
  return (
    // biome-ignore lint/a11y/useMediaCaption: user-uploaded video, captions not available
    <video
      src={url}
      controls
      className="w-full max-h-[400px] bg-black"
      title={fileName}
    />
  );
}

function ZipDownload({
  blobId,
  fileName,
}: { blobId: string; fileName: string }) {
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
  return (
    <a
      href={url}
      download={fileName}
      className="flex items-center gap-2 px-4 py-2 border border-border hover:border-primary transition-colors text-sm font-heading"
      data-ocid="zine.button"
    >
      <Download className="h-4 w-4" /> {fileName}
    </a>
  );
}

function TextFileModal({
  blobId,
  fileName,
  onClose,
}: { blobId: string; fileName: string; onClose: () => void }) {
  const { getBlobUrl } = useFileUpload();
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  // biome-ignore lint/correctness/useExhaustiveDependencies: getBlobUrl identity changes each render
  useEffect(() => {
    getBlobUrl(blobId).then(async (url) => {
      try {
        const res = await fetch(url);
        const text = await res.text();
        setContent(text);
      } catch {
        setContent("Failed to load text file.");
      } finally {
        setLoading(false);
      }
    });
  }, [blobId]);

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-2xl max-h-[80vh] overflow-y-auto bg-card border-border"
        data-ocid="text.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-heading text-foreground">
            {fileName}
          </DialogTitle>
        </DialogHeader>
        {loading ? (
          <div
            className="flex items-center justify-center py-12"
            data-ocid="text.loading_state"
          >
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <pre className="text-sm text-foreground/80 whitespace-pre-wrap font-mono leading-relaxed">
            {content}
          </pre>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          data-ocid="text.close_button"
        >
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export default function ZineDetailPage() {
  const { id } = useParams({ from: "/zines/$id" });
  const navigate = useNavigate();
  const issueId = id ? BigInt(id) : null;

  const { data: issue, isLoading } = useGetIssue(issueId);
  const { data: isAdmin } = useIsAdmin();
  const deleteIssue = useDeleteIssue();

  const [editOpen, setEditOpen] = useState(false);
  const [textModalFile, setTextModalFile] = useState<{
    blobId: string;
    fileName: string;
  } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const handleDelete = async () => {
    if (!issue) return;
    try {
      await deleteIssue.mutateAsync(issue.id);
      toast.success("Issue deleted");
      navigate({ to: "/zines" });
    } catch {
      toast.error("Failed to delete issue");
    }
  };

  if (isLoading) {
    return (
      <div
        className="container mx-auto px-4 py-16 max-w-5xl"
        data-ocid="zine.loading_state"
      >
        <Skeleton className="h-8 w-48 bg-muted mb-8" />
        <Skeleton className="h-12 w-2/3 bg-muted mb-4" />
        <Skeleton className="h-4 w-full bg-muted" />
      </div>
    );
  }

  if (!issue) {
    return (
      <div
        className="container mx-auto px-4 py-32 text-center"
        data-ocid="zine.error_state"
      >
        <p className="font-heading text-muted-foreground tracking-widest uppercase text-sm">
          Issue not found
        </p>
        <Button
          asChild
          variant="outline"
          className="mt-6 border-border"
          data-ocid="zine.button"
        >
          <Link to="/zines">Back to Zines</Link>
        </Button>
      </div>
    );
  }

  const imageFiles = issue.fileBlobIds.filter(
    (f) =>
      f.fileType.startsWith("image/") ||
      f.fileName.match(/\.(jpg|jpeg|png|gif|webp)$/i),
  );
  const videoFiles = issue.fileBlobIds.filter(
    (f) =>
      f.fileType.startsWith("video/") ||
      f.fileName.match(/\.(mp4|webm|mov|avi)$/i),
  );
  const textFiles = issue.fileBlobIds.filter(
    (f) => f.fileType === "text/plain" || f.fileName.match(/\.txt$/i),
  );
  const zipFiles = issue.fileBlobIds.filter(
    (f) => f.fileType === "application/zip" || f.fileName.match(/\.zip$/i),
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link
          to="/zines"
          className="inline-flex items-center gap-2 text-xs font-heading tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors mb-10"
          data-ocid="zine.link"
        >
          <ArrowLeft className="h-3 w-3" /> All Issues
        </Link>

        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="font-heading text-[10px] tracking-[0.3em] uppercase text-muted-foreground mb-3">
              {new Date(Number(issue.createdAt)).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1 className="font-display text-4xl md:text-6xl text-foreground leading-none mb-4">
              {issue.title}
            </h1>
            {issue.description && (
              <p className="text-foreground/70 max-w-2xl leading-relaxed">
                {issue.description}
              </p>
            )}
          </div>
          {isAdmin && (
            <div className="flex items-center gap-2 ml-4 flex-shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
                className="border-border"
                data-ocid="zine.edit_button"
              >
                <Edit2 className="h-3 w-3 mr-1" /> Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeleteConfirm(true)}
                className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                data-ocid="zine.delete_button"
              >
                <Trash2 className="h-3 w-3 mr-1" /> Delete
              </Button>
            </div>
          )}
        </div>

        {imageFiles.length > 0 && (
          <section className="mb-12">
            <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">
              Read
            </h2>
            <FlipBookViewer files={issue.fileBlobIds} />
          </section>
        )}

        {(videoFiles.length > 0 ||
          textFiles.length > 0 ||
          zipFiles.length > 0) && (
          <section className="mb-12">
            <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">
              Downloads & Media
            </h2>
            <div className="space-y-6">
              {videoFiles.map((f) => (
                <div key={f.blobId} className="space-y-2">
                  <p className="text-xs font-heading tracking-widest text-muted-foreground flex items-center gap-1">
                    <Play className="h-3 w-3" /> {f.fileName}
                  </p>
                  <BlobVideo blobId={f.blobId} fileName={f.fileName} />
                </div>
              ))}
              {textFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {textFiles.map((f) => (
                    <Button
                      key={f.blobId}
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setTextModalFile({
                          blobId: f.blobId,
                          fileName: f.fileName,
                        })
                      }
                      className="border-border"
                      data-ocid="zine.button"
                    >
                      <FileText className="h-3 w-3 mr-2" /> {f.fileName}
                    </Button>
                  ))}
                </div>
              )}
              {zipFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {zipFiles.map((f) => (
                    <ZipDownload
                      key={f.blobId}
                      blobId={f.blobId}
                      fileName={f.fileName}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {issue.artistLinks.length > 0 && (
          <section className="mb-12">
            <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">
              Artists & Contributors
            </h2>
            <div className="flex flex-wrap gap-2">
              {issue.artistLinks.map((link, i) => (
                <a
                  key={`${link.name}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 border border-border hover:border-primary hover:text-primary transition-all text-sm font-heading"
                  data-ocid={`zine.item.${i + 1}`}
                >
                  {link.name} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </section>
        )}

        {issue.socialPostLinks.length > 0 && (
          <section className="mb-12">
            <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-muted-foreground mb-6">
              Posts & Links
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {issue.socialPostLinks.map((post, i) => (
                <a
                  key={`${post.label}-${post.url}`}
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 border border-border hover:border-primary transition-all group"
                  data-ocid={`zine.item.${i + 1}`}
                >
                  <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  <span className="text-sm font-heading group-hover:text-primary transition-colors">
                    {post.label}
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}
      </motion.div>

      {editOpen && (
        <UploadModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          editing={issue}
        />
      )}
      {textModalFile && (
        <TextFileModal
          blobId={textModalFile.blobId}
          fileName={textModalFile.fileName}
          onClose={() => setTextModalFile(null)}
        />
      )}

      <Dialog
        open={deleteConfirm}
        onOpenChange={(v) => !v && setDeleteConfirm(false)}
      >
        <DialogContent
          className="bg-card border-border"
          data-ocid="delete.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-heading text-foreground">
              Delete Issue?
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently delete "{issue.title}". This cannot be undone.
          </p>
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirm(false)}
              className="border-border"
              data-ocid="delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={deleteIssue.isPending}
              className="bg-destructive text-destructive-foreground"
              data-ocid="delete.confirm_button"
            >
              {deleteIssue.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
