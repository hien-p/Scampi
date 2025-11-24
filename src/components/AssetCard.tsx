import { Asset } from "../types";
import { clsx } from "clsx";
import { ShieldAlert, ShieldCheck, ShieldQuestion, EyeOff, Trash2 } from "lucide-react";

interface AssetCardProps {
    asset: Asset;
    selected: boolean;
    onSelect: (id: string) => void;
    onHide?: (id: string) => void;
    onBurn?: (id: string) => void;
    onVote?: (packageId: string, type: "LEGIT" | "SCAM") => void;
}

export function AssetCard({ asset, selected, onSelect, onHide, onBurn, onVote }: AssetCardProps) {
    const statusColors = {
        LEGIT: "border-green-500 bg-green-500/10",
        SUSPICIOUS: "border-yellow-500 bg-yellow-500/10",
        SCAM: "border-red-500 bg-red-500/10",
        UNKNOWN: "border-gray-500 bg-gray-500/10",
    };

    const StatusIcon = {
        LEGIT: ShieldCheck,
        SUSPICIOUS: ShieldQuestion,
        SCAM: ShieldAlert,
        UNKNOWN: ShieldQuestion,
    }[asset.status];

    return (
        <div
            className={clsx(
                "relative group rounded-xl border p-4 transition-all hover:shadow-lg cursor-pointer",
                statusColors[asset.status],
                selected && "ring-2 ring-blue-500"
            )}
            onClick={() => onSelect(asset.id)}
        >
            <div className="aspect-square w-full overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-800 mb-4 relative">
                {asset.imageUrl ? (
                    <img
                        src={asset.imageUrl}
                        alt={asset.name || "Asset"}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://placehold.co/400x400?text=No+Image";
                        }}
                    />
                ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                        No Image
                    </div>
                )}
                <div className="absolute top-2 right-2">
                    <StatusIcon className={clsx("w-6 h-6", {
                        "text-green-600": asset.status === "LEGIT",
                        "text-yellow-600": asset.status === "SUSPICIOUS",
                        "text-red-600": asset.status === "SCAM",
                        "text-gray-600": asset.status === "UNKNOWN",
                    })} />
                </div>
            </div>

            <h3 className="font-bold truncate" title={asset.name || ""}>{asset.name}</h3>
            <p className="text-xs text-gray-500 truncate" title={asset.id}>{asset.id}</p>

            {asset.reason && (
                <p className="mt-2 text-xs font-mono text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 p-1 rounded">
                    {asset.reason}
                </p>
            )}

            <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                <div className="flex gap-2">
                    <span title="Community Legit Votes" className="flex items-center gap-1 text-green-600">
                        👍 {asset.votes?.legit || 0}
                    </span>
                    <span title="Community Scam Votes" className="flex items-center gap-1 text-red-600">
                        👎 {asset.votes?.scam || 0}
                    </span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); onVote?.(asset.type.split("::")[0], "LEGIT"); }}
                        className="p-1 hover:bg-green-100 rounded text-green-600"
                        title="Vote Legit"
                    >
                        👍
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onVote?.(asset.type.split("::")[0], "SCAM"); }}
                        className="p-1 hover:bg-red-100 rounded text-red-600"
                        title="Vote Scam"
                    >
                        👎
                    </button>
                </div>
            </div>

            <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button
                    onClick={(e) => { e.stopPropagation(); onHide?.(asset.id); }}
                    className="p-1.5 bg-gray-800 text-white rounded-full hover:bg-gray-700"
                    title="Hide"
                >
                    <EyeOff size={14} />
                </button>
            </div>

            <div className="mt-4 flex justify-end">
                <input
                    type="checkbox"
                    checked={selected}
                    readOnly
                    className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
            </div>
        </div>
    );
}
