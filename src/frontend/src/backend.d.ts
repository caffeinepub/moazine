import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ZineIssue {
    id: bigint;
    socialPostLinks: Array<{
        url: string;
        label: string;
    }>;
    title: string;
    createdAt: bigint;
    description: string;
    coverBlobId: string;
    artistLinks: Array<{
        url: string;
        name: string;
    }>;
    fileBlobIds: Array<{
        fileName: string;
        fileType: string;
        blobId: string;
    }>;
}
export interface SocialLink {
    url: string;
    platform: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createIssue(input: ZineIssue): Promise<bigint>;
    deleteIssue(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getIssue(id: bigint): Promise<ZineIssue | null>;
    getSiteAbout(): Promise<string>;
    getSiteSocialLinks(): Promise<Array<SocialLink>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listIssues(): Promise<Array<ZineIssue>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateIssue(id: bigint, issue: ZineIssue): Promise<void>;
    updateSiteAbout(about: string): Promise<void>;
    updateSiteSocialLinks(links: Array<SocialLink>): Promise<void>;
}
