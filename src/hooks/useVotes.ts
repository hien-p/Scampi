import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentAccount, useSignPersonalMessage } from "@mysten/dapp-kit";

// Mock data store
const MOCK_VOTES: Record<string, { legit: number; scam: number; userVote?: "LEGIT" | "SCAM" }> = {};

export function useVotes(packageIds: string[]) {
    const account = useCurrentAccount();
    const queryClient = useQueryClient();
    const { mutateAsync: signMessage } = useSignPersonalMessage();

    const { data: votes } = useQuery({
        queryKey: ["votes", packageIds, account?.address],
        queryFn: async () => {
            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 500));

            const result: Record<string, { legit: number; scam: number; userVote?: "LEGIT" | "SCAM" }> = {};
            packageIds.forEach((id) => {
                if (!MOCK_VOTES[id]) {
                    // Randomize some data for demo
                    MOCK_VOTES[id] = {
                        legit: Math.floor(Math.random() * 5),
                        scam: Math.floor(Math.random() * 2),
                    };
                }
                result[id] = { ...MOCK_VOTES[id] };
            });
            return result;
        },
        enabled: packageIds.length > 0,
    });

    const voteMutation = useMutation({
        mutationFn: async ({ packageId, voteType }: { packageId: string; voteType: "LEGIT" | "SCAM" }) => {
            if (!account) throw new Error("Connect wallet to vote");

            // Sign message to prove identity (simulation of backend requirement)
            const message = new TextEncoder().encode(`Vote ${voteType} for package ${packageId}`);
            await signMessage({ message });

            // Update mock store
            if (!MOCK_VOTES[packageId]) MOCK_VOTES[packageId] = { legit: 0, scam: 0 };

            // Simple toggle logic for mock
            if (voteType === "LEGIT") MOCK_VOTES[packageId].legit++;
            else MOCK_VOTES[packageId].scam++;

            MOCK_VOTES[packageId].userVote = voteType;

            return { packageId, voteType };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["votes"] });
        },
    });

    return {
        votes,
        castVote: voteMutation.mutate,
        isVoting: voteMutation.isPending,
    };
}
