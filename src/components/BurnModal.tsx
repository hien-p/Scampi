import { useEffect, useState } from "react";
import { useBurn } from "../hooks/useBurn";
import { useCurrentAccount } from "@mysten/dapp-kit";
import { Loader2, AlertTriangle } from "lucide-react";

interface BurnModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedIds: string[];
    onConfirm: () => void;
}

export function BurnModal({ isOpen, onClose, selectedIds, onConfirm }: BurnModalProps) {
    const { dryRunBurn, executeBurn, isBurning } = useBurn();
    const account = useCurrentAccount();
    const [gasEstimate, setGasEstimate] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loadingEstimate, setLoadingEstimate] = useState(false);

    useEffect(() => {
        if (isOpen && selectedIds.length > 0 && account) {
            setLoadingEstimate(true);
            setError(null);
            dryRunBurn(selectedIds, account.address)
                .then((res) => {
                    const gasUsed = res.effects.gasUsed;
                    const totalGas = BigInt(gasUsed.computationCost) + BigInt(gasUsed.storageCost) - BigInt(gasUsed.storageRebate);
                    // Convert MIST to SUI (approx)
                    setGasEstimate((Number(totalGas) / 1e9).toFixed(6));
                })
                .catch((err) => {
                    console.error(err);
                    setError("Failed to estimate gas. Transaction might fail.");
                })
                .finally(() => setLoadingEstimate(false));
        }
    }, [isOpen, selectedIds, account]);

    if (!isOpen) return null;

    const handleBurn = () => {
        executeBurn(selectedIds, () => {
            onConfirm();
            onClose();
        }, (err) => {
            setError(err.message || "Transaction failed");
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl max-w-md w-full p-6 shadow-2xl border border-gray-200 dark:border-zinc-800">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-red-600">
                    <AlertTriangle /> Confirm Burn
                </h2>

                <p className="mb-4 text-gray-600 dark:text-gray-300">
                    You are about to remove <strong>{selectedIds.length}</strong> items from your wallet.
                    This action involves sending them to the null address (0x0) and cannot be undone.
                </p>

                <div className="bg-gray-100 dark:bg-zinc-800 p-4 rounded-lg mb-6">
                    <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-500">Items:</span>
                        <span className="font-mono">{selectedIds.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm text-gray-500">Estimated Gas:</span>
                        <span className="font-mono">
                            {loadingEstimate ? <Loader2 className="animate-spin w-4 h-4 inline" /> : `${gasEstimate} SUI`}
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">
                        {error}
                    </div>
                )}

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={isBurning}
                        className="px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleBurn}
                        disabled={isBurning || loadingEstimate}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isBurning && <Loader2 className="animate-spin w-4 h-4" />}
                        Confirm Burn
                    </button>
                </div>
            </div>
        </div>
    );
}
