import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ZineIssue } from "../backend";
import { useFileUpload } from "../hooks/useFileUpload";
import { useCreateIssue, useUpdateIssue } from "../hooks/useQueries";

interface Props {
  open: boolean;
  onClose: () => void;
  editing?: ZineIssue | null;
}

type LinkPair = { name: string; url: string };
type PostLink = { label: string; url: string };
type FileEntry = { file: File; progress: number; blobId?: string; key: string };

export default function UploadModal({ open, onClose, editing }: Props) {
  const createIssue = useCreateIssue();
  const updateIssue = useUpdateIssue();
  const { uploadFile } = useFileUpload();

  const [title, setTitle] = useState(editing?.title ?? "");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [pageFiles, setPageFiles] = useState<FileEntry[]>([]);
  const [artistLinks, setArtistLinks] = useState<
    (LinkPair & { key: string })[]
  >(
    editing?.artistLinks.map((l, i) => ({
      name: l.name,
      url: l.url,
      key: `a${i}`,
    })) ?? [],
  );
  const [socialPosts, setSocialPosts] = useState<
    (PostLink & { key: string })[]
  >(
    editing?.socialPostLinks.map((l, i) => ({
      label: l.label,
      url: l.url,
      key: `s${i}`,
    })) ?? [],
  );
  const [uploading, setUploading] = useState(false);
  const [coverProgress, setCoverProgress] = useState(0);

  const isEdit = !!editing;

  const addArtistLink = () =>
    setArtistLinks((l) => [...l, { name: "", url: "", key: `a${Date.now()}` }]);
  const removeArtistLink = (key: string) =>
    setArtistLinks((l) => l.filter((item) => item.key !== key));
  const updateArtistLink = (key: string, f: keyof LinkPair, v: string) =>
    setArtistLinks((l) =>
      l.map((item) => (item.key === key ? { ...item, [f]: v } : item)),
    );

  const addSocialPost = () =>
    setSocialPosts((l) => [
      ...l,
      { label: "", url: "", key: `s${Date.now()}` },
    ]);
  const removeSocialPost = (key: string) =>
    setSocialPosts((l) => l.filter((item) => item.key !== key));
  const updateSocialPost = (key: string, f: keyof PostLink, v: string) =>
    setSocialPosts((l) =>
      l.map((item) => (item.key === key ? { ...item, [f]: v } : item)),
    );

  const handlePageFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setPageFiles((prev) => [
      ...prev,
      ...files.map((f) => ({
        file: f,
        progress: 0,
        key: `${f.name}-${Date.now()}`,
      })),
    ]);
  };

  const removePageFile = (key: string) =>
    setPageFiles((l) => l.filter((item) => item.key !== key));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    setUploading(true);

    try {
      let coverBlobId = editing?.coverBlobId ?? "";
      if (coverFile) {
        coverBlobId = await uploadFile(coverFile, "cover");
        setCoverProgress(100);
      }

      const uploadedPages = await Promise.all(
        pageFiles.map(async (entry, i) => {
          if (entry.blobId)
            return {
              blobId: entry.blobId,
              fileName: entry.file.name,
              fileType: entry.file.type,
            };
          const blobId = await uploadFile(entry.file, `page_${i}`);
          setPageFiles((prev) =>
            prev.map((p) =>
              p.key === entry.key ? { ...p, blobId, progress: 100 } : p,
            ),
          );
          return {
            blobId,
            fileName: entry.file.name,
            fileType: entry.file.type,
          };
        }),
      );

      const existingFiles = isEdit
        ? editing!.fileBlobIds.map((f) => ({
            blobId: f.blobId,
            fileName: f.fileName,
            fileType: f.fileType,
          }))
        : [];

      const issue: ZineIssue = {
        id: editing?.id ?? BigInt(0),
        title: title.trim(),
        description: description.trim(),
        coverBlobId,
        fileBlobIds: [...existingFiles, ...uploadedPages],
        artistLinks: artistLinks.filter((l) => l.name && l.url),
        socialPostLinks: socialPosts.filter((l) => l.label && l.url),
        createdAt: editing?.createdAt ?? BigInt(Date.now()),
      };

      if (isEdit) {
        await updateIssue.mutateAsync({ id: editing!.id, issue });
        toast.success("Issue updated!");
      } else {
        await createIssue.mutateAsync(issue);
        toast.success("Issue created!");
      }
      onClose();
    } catch (err: any) {
      toast.error(err?.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card border-border"
        data-ocid="upload.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-heading text-foreground">
            {isEdit ? "Edit Issue" : "Upload New Issue"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-1">
            <Label htmlFor="title" className="text-foreground">
              Title *
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Issue title..."
              className="bg-muted border-border text-foreground"
              data-ocid="upload.input"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="description" className="text-foreground">
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this issue about?"
              className="bg-muted border-border text-foreground min-h-[80px]"
              data-ocid="upload.textarea"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-foreground">Cover Image</Label>
            <div
              className="border border-dashed border-border p-4 text-center"
              data-ocid="upload.dropzone"
            >
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                className="hidden"
                id="cover-upload"
              />
              <label htmlFor="cover-upload" className="cursor-pointer">
                <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  {coverFile ? coverFile.name : "Click to select cover image"}
                </p>
              </label>
              {coverProgress > 0 && coverProgress < 100 && (
                <p className="text-xs text-primary mt-1">{coverProgress}%</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">
              Pages & Files (images, txt, zip, video)
            </Label>
            <div
              className="border border-dashed border-border p-4 text-center"
              data-ocid="upload.dropzone"
            >
              <input
                type="file"
                accept="image/*,text/plain,application/zip,.zip,video/*"
                multiple
                onChange={handlePageFiles}
                className="hidden"
                id="pages-upload"
              />
              <label htmlFor="pages-upload" className="cursor-pointer">
                <Upload className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Click to add pages/files
                </p>
              </label>
            </div>
            {pageFiles.length > 0 && (
              <div className="space-y-1">
                {pageFiles.map((entry) => (
                  <div
                    key={entry.key}
                    className="flex items-center justify-between text-xs text-muted-foreground border border-border px-3 py-2"
                  >
                    <span className="truncate max-w-[200px]">
                      {entry.file.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {entry.blobId && <span className="text-primary">✓</span>}
                      <button
                        type="button"
                        onClick={() => removePageFile(entry.key)}
                        className="hover:text-destructive"
                        data-ocid="upload.delete_button"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {isEdit && editing && editing.fileBlobIds.length > 0 && (
              <p className="text-xs text-muted-foreground">
                {editing.fileBlobIds.length} existing file(s) will be retained.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Artist Links</Label>
            {artistLinks.map((link) => (
              <div key={link.key} className="flex gap-2">
                <Input
                  placeholder="Artist / account name"
                  value={link.name}
                  onChange={(e) =>
                    updateArtistLink(link.key, "name", e.target.value)
                  }
                  className="bg-muted border-border text-foreground"
                  data-ocid="upload.input"
                />
                <Input
                  placeholder="URL"
                  value={link.url}
                  onChange={(e) =>
                    updateArtistLink(link.key, "url", e.target.value)
                  }
                  className="bg-muted border-border text-foreground"
                  data-ocid="upload.input"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeArtistLink(link.key)}
                  data-ocid="upload.delete_button"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addArtistLink}
              className="border-border"
              data-ocid="upload.button"
            >
              <Plus className="h-3 w-3 mr-1" /> Add Artist
            </Button>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">Social Post Links</Label>
            {socialPosts.map((post) => (
              <div key={post.key} className="flex gap-2">
                <Input
                  placeholder="Label"
                  value={post.label}
                  onChange={(e) =>
                    updateSocialPost(post.key, "label", e.target.value)
                  }
                  className="bg-muted border-border text-foreground"
                  data-ocid="upload.input"
                />
                <Input
                  placeholder="URL"
                  value={post.url}
                  onChange={(e) =>
                    updateSocialPost(post.key, "url", e.target.value)
                  }
                  className="bg-muted border-border text-foreground"
                  data-ocid="upload.input"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSocialPost(post.key)}
                  data-ocid="upload.delete_button"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSocialPost}
              className="border-border"
              data-ocid="upload.button"
            >
              <Plus className="h-3 w-3 mr-1" /> Add Post Link
            </Button>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              data-ocid="upload.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={uploading}
              className="bg-primary text-primary-foreground"
              data-ocid="upload.submit_button"
            >
              {uploading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {uploading
                ? "Uploading..."
                : isEdit
                  ? "Save Changes"
                  : "Publish Issue"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
