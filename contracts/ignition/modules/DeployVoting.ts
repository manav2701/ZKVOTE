import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("VotingModule", (m) => {
  // The contract has no constructor arguments, so the array is empty.
  const voting = m.contract("VotingDApp", []);

  return { voting };
});