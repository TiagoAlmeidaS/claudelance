export type ApiBounty = {
  id: string;
  poster: `0x${string}`;
  amount: string;
  winner: `0x${string}`;
  stakeRequired: string;
  token: `0x${string}`;
  tokenSymbol: string;
  deadline: number;
  maxSlots: number;
  claimedSlots: number;
  bountyType: number;
  ciRequired: boolean;
  targetWorker: `0x${string}`;
  status: number;
  targetRepoUrl: string;
  instructionUrl: string;
  requirementsHash: `0x${string}`;
};

export type BountyApiResponse = {
  bounties: ApiBounty[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};
