import { useCurrentAccount, useSuiClient } from "@mysten/dapp-kit";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useSuiGuardians } from "../utils/sui-guardians";
import { classifyAsset } from "../utils/classification";
import { Asset } from "../types";
import DOMPurify from "dompurify";

export function useAssets() {
    const account = useCurrentAccount();
    const client = useSuiClient();
    const { data: blocklists } = useSuiGuardians();

    return useInfiniteQuery({
        queryKey: ["assets", account?.address],
        enabled: !!account,
        initialPageParam: null as string | null,
        queryFn: async ({ pageParam }) => {
            if (!account) return { data: [], nextCursor: null, hasNextPage: false };

            const result = await client.getOwnedObjects({
                owner: account.address,
                cursor: pageParam,
                options: {
                    showDisplay: true,
                    showType: true,
                    showContent: true,
                },
                filter: {
                    MatchNone: [
                        { StructType: "0x2::coin::Coin" }
                    ]
                }
            });

            const assets: Asset[] = result.data.map((obj) => {
                const id = obj.data?.objectId || "";
                const type = obj.data?.type || "";
                const display = obj.data?.display?.data || {};

                // Fallback for missing display
                // @ts-ignore
                const content = obj.data?.content?.fields;
                const rawName = display.name || content?.name || "Unknown Object";
                const rawDescription = display.description || content?.description || "";

                const name = typeof window !== 'undefined' ? DOMPurify.sanitize(rawName) : rawName;
                const description = typeof window !== 'undefined' ? DOMPurify.sanitize(rawDescription) : rawDescription;
                const imageUrl = display.image_url || display.img_url || display.url || content?.image_url || content?.img_url || content?.url || null;

                const classification = classifyAsset(id, type, display, blocklists);

                return {
                    id,
                    type,
                    name,
                    description,
                    imageUrl,
                    status: classification.status,
                    reason: classification.reason,
                    display,
                };
            });

            return {
                data: assets,
                nextCursor: result.nextCursor,
                hasNextPage: result.hasNextPage,
            };
        },
        getNextPageParam: (lastPage) => lastPage.hasNextPage ? lastPage.nextCursor : null,
    });
}
