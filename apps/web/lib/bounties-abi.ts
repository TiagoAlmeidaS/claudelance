export const bountiesAbi = [
  {
    type: "function",
    name: "bountyCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "bounties",
    stateMutability: "view",
    inputs: [{ type: "uint256", name: "bountyId" }],
    outputs: [
      {
        type: "tuple",
        components: [
          { type: "address", name: "poster" },
          { type: "uint256", name: "amount" },
          { type: "address", name: "winner" },
          { type: "uint256", name: "stakeRequired" },
          { type: "address", name: "token" },
          { type: "uint64", name: "deadline" },
          { type: "uint8", name: "maxSlots" },
          { type: "uint8", name: "claimedSlots" },
          { type: "uint8", name: "bountyType" },
          { type: "bool", name: "ciRequired" },
          { type: "address", name: "targetWorker" },
          { type: "uint8", name: "status" },
          { type: "string", name: "targetRepoUrl" },
          { type: "string", name: "instructionUrl" },
          { type: "bytes32", name: "requirementsHash" },
        ],
        name: "",
      },
    ],
  },
] as const;
