import { useState, useEffect } from "react";

const STORAGE_KEY = "sui-wallet-cleanup-hidden";

export function useHiddenAssets() {
    const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            setHiddenIds(new Set(JSON.parse(stored)));
        }
    }, []);

    const hideAsset = (id: string) => {
        const newHidden = new Set(hiddenIds);
        newHidden.add(id);
        setHiddenIds(newHidden);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(newHidden)));
    };

    const unhideAsset = (id: string) => {
        const newHidden = new Set(hiddenIds);
        newHidden.delete(id);
        setHiddenIds(newHidden);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(newHidden)));
    };

    return { hiddenIds, hideAsset, unhideAsset };
}
