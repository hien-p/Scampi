export type AssetStatus = "LEGIT" | "SUSPICIOUS" | "SCAM" | "UNKNOWN";

export interface Asset {
    id: string;
    type: string;
    name: string | null;
    description: string | null;
    imageUrl: string | null;
    status: AssetStatus;
    reason?: string;
    display?: Record<string, string>;
    votes?: { legit: number; scam: number; userVote?: "LEGIT" | "SCAM" };
}

export interface ClassificationResult {
    status: AssetStatus;
    reason?: string;
}
