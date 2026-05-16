import { celo } from "viem/chains";
import { celoSepolia } from "./chain";

export type DeploymentInfo = {
  core: `0x${string}`;
  tokens: Record<"cUSD" | "CELO" | "USDC", `0x${string}`>;
};

export const deployments: Record<number, DeploymentInfo> = {
  [celo.id]: {
    core: "0x1362d874F40B7e28836cBeCcA14f5EfBe6c6E423",
    tokens: {
      cUSD: "0x765DE816845861e75A25fCA122bb6898B8B1282a",
      CELO: "0x471EcE3750Da237f93B8E339c536989b8978a438",
      USDC: "0xcebA9300f2b948710d2653dD7B07f33A8B32118C",
    },
  },
  [celoSepolia.id]: {
    core: "0xC478e36CC213Cb459282b5B690bF8FF4975A911F",
    tokens: {
      cUSD: "0xeB9595f4d14A4AEB23cc535007c973e50F1307E7",
      CELO: "0x68128f321E01C2388628c549E3a4Ea016DB01968",
      USDC: "0x71f44190dCE495b663700A3e96909988b8fbF3F9",
    },
  },
};

export function getDeployment(chainId: number): DeploymentInfo {
  const dep = deployments[chainId];
  if (!dep) throw new Error(`No deployment for chain ${chainId}`);
  return dep;
}

export const TOKEN_SYMBOLS: Record<string, string> = {};
for (const dep of Object.values(deployments)) {
  for (const [symbol, address] of Object.entries(dep.tokens)) {
    TOKEN_SYMBOLS[address.toLowerCase()] = symbol;
  }
}
