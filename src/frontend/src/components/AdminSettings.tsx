import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Principal } from "@icp-sdk/core/principal";
import { Loader2, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { SocialLink } from "../backend";
import { UserRole } from "../backend";
import { useActor } from "../hooks/useActor";
import {
  useGetSiteAbout,
  useGetSiteSocialLinks,
  useUpdateSiteAbout,
  useUpdateSiteSocialLinks,
} from "../hooks/useQueries";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AdminSettings({ open, onClose }: Props) {
  const { data: aboutText = "" } = useGetSiteAbout();
  const { data: socialLinks = [] } = useGetSiteSocialLinks();
  const updateAbout = useUpdateSiteAbout();
  const updateSocial = useUpdateSiteSocialLinks();
  const { actor } = useActor();

  const [about, setAbout] = useState("");
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [principalInput, setPrincipalInput] = useState("");
  const [assigningRole, setAssigningRole] = useState(false);

  useEffect(() => {
    setAbout(aboutText);
  }, [aboutText]);
  useEffect(() => {
    setLinks(socialLinks);
  }, [socialLinks]);

  const addLink = () => setLinks((l) => [...l, { platform: "", url: "" }]);
  const removeLink = (i: number) =>
    setLinks((l) => l.filter((_, idx) => idx !== i));
  const updateLink = (i: number, field: keyof SocialLink, val: string) =>
    setLinks((l) =>
      l.map((item, idx) => (idx === i ? { ...item, [field]: val } : item)),
    );

  const saveAbout = async () => {
    try {
      await updateAbout.mutateAsync(about);
      toast.success("About text updated");
    } catch {
      toast.error("Failed to update about text");
    }
  };

  const saveSocialLinks = async () => {
    try {
      await updateSocial.mutateAsync(links);
      toast.success("Social links updated");
    } catch {
      toast.error("Failed to update social links");
    }
  };

  const assignAdmin = async () => {
    if (!actor || !principalInput.trim()) return;
    setAssigningRole(true);
    try {
      const principal = Principal.fromText(principalInput.trim());
      await actor.assignCallerUserRole(principal, UserRole.admin);
      toast.success("Admin role assigned");
      setPrincipalInput("");
    } catch {
      toast.error("Failed to assign admin role");
    } finally {
      setAssigningRole(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-lg bg-card border-border"
        data-ocid="admin.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-heading text-foreground">
            Admin Settings
          </DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="about">
          <TabsList className="w-full bg-muted">
            <TabsTrigger value="about" data-ocid="admin.tab">
              About
            </TabsTrigger>
            <TabsTrigger value="social" data-ocid="admin.tab">
              Social Links
            </TabsTrigger>
            <TabsTrigger value="roles" data-ocid="admin.tab">
              Roles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="space-y-3 mt-4">
            <Label className="text-foreground">Site About Text</Label>
            <Textarea
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              className="bg-muted border-border min-h-[120px] text-foreground"
              data-ocid="admin.textarea"
            />
            <Button
              onClick={saveAbout}
              disabled={updateAbout.isPending}
              className="bg-primary text-primary-foreground"
              data-ocid="admin.save_button"
            >
              {updateAbout.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Save About
            </Button>
          </TabsContent>

          <TabsContent value="social" className="space-y-3 mt-4">
            <div className="space-y-2">
              {links.map((link, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: social links have no stable unique id
                <div key={i} className="flex gap-2 items-center">
                  <Input
                    placeholder="platform (instagram, tiktok...)"
                    value={link.platform}
                    onChange={(e) => updateLink(i, "platform", e.target.value)}
                    className="bg-muted border-border text-foreground"
                    data-ocid="admin.input"
                  />
                  <Input
                    placeholder="URL"
                    value={link.url}
                    onChange={(e) => updateLink(i, "url", e.target.value)}
                    className="bg-muted border-border text-foreground"
                    data-ocid="admin.input"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLink(i)}
                    data-ocid="admin.delete_button"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={addLink}
                className="border-border"
                data-ocid="admin.button"
              >
                <Plus className="h-4 w-4 mr-1" /> Add Link
              </Button>
              <Button
                size="sm"
                onClick={saveSocialLinks}
                disabled={updateSocial.isPending}
                className="bg-primary text-primary-foreground"
                data-ocid="admin.save_button"
              >
                {updateSocial.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Save
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="roles" className="space-y-3 mt-4">
            <Label className="text-foreground">Assign Admin Role</Label>
            <Input
              placeholder="Principal ID"
              value={principalInput}
              onChange={(e) => setPrincipalInput(e.target.value)}
              className="bg-muted border-border text-foreground"
              data-ocid="admin.input"
            />
            <Button
              onClick={assignAdmin}
              disabled={assigningRole || !principalInput.trim()}
              className="bg-primary text-primary-foreground"
              data-ocid="admin.submit_button"
            >
              {assigningRole && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Assign Admin
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
