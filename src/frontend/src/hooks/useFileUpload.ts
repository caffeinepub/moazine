import { HttpAgent } from "@icp-sdk/core/agent";
import { useState } from "react";
import { loadConfig } from "../config";
import { StorageClient } from "../utils/StorageClient";
import { useInternetIdentity } from "./useInternetIdentity";

export function useFileUpload() {
  const { identity } = useInternetIdentity();
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>(
    {},
  );

  const uploadFile = async (file: File, key?: string): Promise<string> => {
    const config = await loadConfig();
    const agent = new HttpAgent({
      host: config.backend_host,
      identity: identity || undefined,
    });
    if (config.backend_host?.includes("localhost")) {
      await agent.fetchRootKey().catch(() => {});
    }
    const storageClient = new StorageClient(
      config.bucket_name,
      config.storage_gateway_url,
      config.backend_canister_id,
      config.project_id,
      agent,
    );
    const bytes = new Uint8Array(await file.arrayBuffer());
    const onProgress = key
      ? (pct: number) => setUploadProgress((prev) => ({ ...prev, [key]: pct }))
      : undefined;
    const { hash } = await storageClient.putFile(bytes, onProgress);
    return hash;
  };

  const getBlobUrl = async (blobId: string): Promise<string> => {
    if (!blobId) return "";
    const config = await loadConfig();
    const agent = new HttpAgent({ host: config.backend_host });
    const storageClient = new StorageClient(
      config.bucket_name,
      config.storage_gateway_url,
      config.backend_canister_id,
      config.project_id,
      agent,
    );
    return storageClient.getDirectURL(blobId);
  };

  return { uploadFile, getBlobUrl, uploadProgress };
}
