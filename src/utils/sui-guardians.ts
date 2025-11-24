import { useQuery } from "@tanstack/react-query";

const GUARDIANS_REPO = "https://raw.githubusercontent.com/sui-guardians/sui-guardians/main/";

export interface Blocklists {
    packages: string[];
    objects: string[];
    domains: string[];
}

async function fetchBlocklists(): Promise<Blocklists> {
    const [packages, objects, domains] = await Promise.all([
        fetch(GUARDIANS_REPO + "package-list.json").then((res) => res.json()),
        fetch(GUARDIANS_REPO + "object-list.json").then((res) => res.json()),
        fetch(GUARDIANS_REPO + "domain-list.json").then((res) => res.json()),
    ]);

    return {
        packages,
        objects,
        domains,
    };
}

export function useSuiGuardians() {
    return useQuery({
        queryKey: ["sui-guardians"],
        queryFn: fetchBlocklists,
        staleTime: 1000 * 60 * 60, // 1 hour
    });
}
