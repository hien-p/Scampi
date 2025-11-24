import { getFullnodeUrl } from "@mysten/sui/client";
import { createNetworkConfig } from "@mysten/dapp-kit";

const { networkConfig, useNetworkVariable, useNetworkConfig } = createNetworkConfig({
  mainnet: {
    url: getFullnodeUrl("mainnet"),
  },
  testnet: {
    url: getFullnodeUrl("testnet"),
  },
  devnet: {
    url: getFullnodeUrl("devnet"),
  },
});

export { networkConfig, useNetworkVariable, useNetworkConfig };
