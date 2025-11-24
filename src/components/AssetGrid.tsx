"use client";

import { useAssets } from "../hooks/useAssets";
import { AssetCard } from "./AssetCard";
import { useState, useMemo } from "react";
import { Asset, AssetStatus } from "../types";
import { Loader2, Trash2 } from "lucide-react";
import { useHiddenAssets } from "../hooks/useHiddenAssets";
import { BurnModal } from "./BurnModal";
import { useVotes } from "../hooks/useVotes";

export function AssetGrid() {
    const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch } = useAssets();
    const { hiddenIds, hideAsset } = useHiddenAssets();
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [filter, setFilter] = useState<AssetStatus | "ALL">("ALL");
    const [isBurnModalOpen, setIsBurnModalOpen] = useState(false);

    const allAssets = useMemo(() => {
        return data?.pages.flatMap((page) => page.data) || [];
    }, [data]);

    const visibleAssets = useMemo(() => {
        return allAssets.filter((a) => !hiddenIds.has(a.id));
    }, [allAssets, hiddenIds]);

    // Extract package IDs for voting
    const packageIds = useMemo(() => {
        const ids = new Set<string>();
        visibleAssets.forEach(a => {
            const pkgId = a.type.split("::")[0];
            ids.add(pkgId);
        });
        return Array.from(ids);
    }, [visibleAssets]);

    const { votes, castVote } = useVotes(packageIds);

    const filteredAssets = useMemo(() => {
        if (filter === "ALL") return visibleAssets;
        return visibleAssets.filter((a) => a.status === filter);
    }, [visibleAssets, filter]);

    const toggleSelection = (id: string) => {
        const newSelected = new Set(selectedIds);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedIds(newSelected);
    };

    const handleHide = (id: string) => {
        hideAsset(id);
        // Deselect if hidden
        if (selectedIds.has(id)) {
            const newSelected = new Set(selectedIds);
            newSelected.delete(id);
            setSelectedIds(newSelected);
        }
    };

    const handleBurnSuccess = () => {
        setSelectedIds(new Set());
        refetch();
    };

    const handleVote = (packageId: string, type: "LEGIT" | "SCAM") => {
        castVote({ packageId, voteType: type });
    };

    if (isLoading) {
        return (
            <div className="flex justify-center p-12">
                <Loader2 className="animate-spin w-8 h-8 text-blue-500" />
            </div>
        );
    }

    return (
        <div className="w-full max-w-7xl mx-auto p-4">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                    {(["ALL", "SCAM", "SUSPICIOUS", "UNKNOWN", "LEGIT"] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${filter === status
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                                }`}
                        >
                            {status} ({status === "ALL" ? visibleAssets.length : visibleAssets.filter(a => a.status === status).length})
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <div className="text-sm text-gray-500">
                        {selectedIds.size} selected
                    </div>
                    {selectedIds.size > 0 && (
                        <button
                            onClick={() => setIsBurnModalOpen(true)}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                        >
                            <Trash2 size={16} /> Burn Selected
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredAssets.map((asset) => {
                    const pkgId = asset.type.split("::")[0];
                    const assetWithVotes = {
                        ...asset,
                        votes: votes?.[pkgId]
                    };

                    return (
                        <AssetCard
                            key={asset.id}
                            asset={assetWithVotes}
                            selected={selectedIds.has(asset.id)}
                            onSelect={toggleSelection}
                            onHide={handleHide}
                            onVote={handleVote}
                        />
                    );
                })}
            </div>

            {filteredAssets.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No assets found in this category.
                </div>
            )}

            {hasNextPage && (
                <div className="flex justify-center mt-8">
                    <button
                        onClick={() => fetchNextPage()}
                        disabled={isFetchingNextPage}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 flex items-center gap-2"
                    >
                        {isFetchingNextPage && <Loader2 className="animate-spin w-4 h-4" />}
                        Load More
                    </button>
                </div>
            )}

            <BurnModal
                isOpen={isBurnModalOpen}
                onClose={() => setIsBurnModalOpen(false)}
                selectedIds={Array.from(selectedIds)}
                onConfirm={handleBurnSuccess}
            />
        </div>
    );
}
