import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SocialLink, ZineIssue } from "../backend";
import { useActor } from "./useActor";

export function useListIssues() {
  const { actor, isFetching } = useActor();
  return useQuery<ZineIssue[]>({
    queryKey: ["issues"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listIssues();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetIssue(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<ZineIssue | null>({
    queryKey: ["issue", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getIssue(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useGetSiteAbout() {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ["siteAbout"],
    queryFn: async () => {
      if (!actor) return "";
      return actor.getSiteAbout();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetSiteSocialLinks() {
  const { actor, isFetching } = useActor();
  return useQuery<SocialLink[]>({
    queryKey: ["siteSocialLinks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getSiteSocialLinks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateIssue() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (issue: ZineIssue) => {
      if (!actor) throw new Error("Not connected");
      return actor.createIssue(issue);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["issues"] }),
  });
}

export function useUpdateIssue() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, issue }: { id: bigint; issue: ZineIssue }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateIssue(id, issue);
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["issues"] });
      qc.invalidateQueries({ queryKey: ["issue", vars.id.toString()] });
    },
  });
}

export function useDeleteIssue() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteIssue(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["issues"] }),
  });
}

export function useUpdateSiteAbout() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (text: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateSiteAbout(text);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["siteAbout"] }),
  });
}

export function useUpdateSiteSocialLinks() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (links: SocialLink[]) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateSiteSocialLinks(links);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["siteSocialLinks"] }),
  });
}
