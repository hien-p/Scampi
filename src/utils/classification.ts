import { Blocklists } from "./sui-guardians";
import approvedList from "../data/approved-list.json";
import { ClassificationResult } from "../types";

const SCAM_KEYWORDS = [/claim/i, /reward/i, /airdrop/i, /verify/i, /staking pass/i];
const URL_REGEX = /https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.[a-zA-Z]{2,}/;

export function classifyAsset(
    id: string,
    type: string,
    display: Record<string, string> | undefined,
    blocklists: Blocklists | undefined
): ClassificationResult {
    // 1. Check Approved List (Legit)
    const packageId = type.split("::")[0];
    if (approvedList.packages.includes(packageId)) {
        return { status: "LEGIT", reason: "In approved packages list" };
    }

    // 2. Check Blocklists (Scam)
    if (blocklists) {
        if (blocklists.packages.includes(packageId)) {
            return { status: "SCAM", reason: "Package in blocklist" };
        }
        if (blocklists.objects.includes(id)) {
            return { status: "SCAM", reason: "Object ID in blocklist" };
        }

        // Check domains in description/name
        const description = display?.description || "";
        const name = display?.name || "";
        const combinedText = `${name} ${description}`;

        for (const domain of blocklists.domains) {
            // Simple check, can be improved with regex
            if (combinedText.includes(domain)) {
                return { status: "SCAM", reason: "Malicious domain detected" };
            }
        }
    }

    // 3. Heuristics (Suspicious/Scam)
    const name = display?.name || "";
    const description = display?.description || "";

    // Check for URL in name (common scam pattern)
    if (URL_REGEX.test(name)) {
        return { status: "SCAM", reason: "URL detected in name" };
    }

    // Check for scam keywords
    for (const keyword of SCAM_KEYWORDS) {
        if (keyword.test(name) || keyword.test(description)) {
            return { status: "SUSPICIOUS", reason: `Contains keyword: ${keyword.source}` };
        }
    }

    return { status: "UNKNOWN" };
}
