import { useSignAndExecuteTransaction, useSuiClient } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { useState } from "react";

const BURN_ADDRESS = "0x0000000000000000000000000000000000000000000000000000000000000000";

export function useBurn() {
    const { mutate: signAndExecute } = useSignAndExecuteTransaction();
    const client = useSuiClient();
    const [isBurning, setIsBurning] = useState(false);

    const createBurnTx = (objectIds: string[]) => {
        const tx = new Transaction();
        if (objectIds.length === 0) return tx;

        tx.transferObjects(
            objectIds.map((id) => tx.object(id)),
            tx.pure.address(BURN_ADDRESS)
        );
        return tx;
    };

    const dryRunBurn = async (objectIds: string[], sender: string) => {
        const tx = createBurnTx(objectIds);
        tx.setSender(sender);
        const build = await tx.build({ client });
        return client.dryRunTransactionBlock({ transactionBlock: build });
    };

    const executeBurn = (objectIds: string[], onSuccess?: () => void, onError?: (err: any) => void) => {
        setIsBurning(true);
        const tx = createBurnTx(objectIds);

        signAndExecute(
            {
                transaction: tx,
            },
            {
                onSuccess: (result) => {
                    setIsBurning(false);
                    onSuccess?.();
                },
                onError: (error) => {
                    setIsBurning(false);
                    onError?.(error);
                },
            }
        );
    };

    return {
        executeBurn,
        dryRunBurn,
        isBurning,
    };
}
