// contracts/VotingDApp.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Import OpenZeppelin's Ownable contract
import "@openzeppelin/contracts/access/Ownable.sol";

// Make your contract Ownable. The deployer (IP) will be the owner.
contract VotingDApp is Ownable {
    
    // Mapping to track users who have passed on-chain authentication
    mapping(address => bool) public isAuthenticated;

    struct Identity {
        string publicKey; // Voter's public key (VKvoter)
        bytes32 identityHash; // Hash of voter's identity [cite: 232]
    }

    mapping(address => Identity) private identities;
    mapping(string => uint256) public votes;
    string[] public candidates;
    mapping(address => bool) public hasVoted;

    event IdentityRegistered(address indexed user, bytes32 identityHash);
    event IdentityVerified(address indexed user);
    event VoteCast(address indexed voter, string candidate, uint256 totalVotes);

    // The deployer's address (msg.sender) is set as the Owner (IP) [cite: 223-224]
    constructor() Ownable(msg.sender) {
        candidates.push("Alice");
        candidates.push("Bob");
        candidates.push("Charlie");
    }

    /**
     * @notice Register a new voter. Only the IP (owner) can do this.
     * @dev This implements the trusted setup from Figure 2[cite: 258].
     * @param voterAddress The address of the voter to register.
     * @param publicKey The voter's public key (can be their address).
     * @param identityHash The hash of the voter's identity.
     */
    function registerVoter(
        address voterAddress,
        string memory publicKey,
        bytes32 identityHash
    ) public onlyOwner { // <-- Only IP can call this
        require(
            bytes(identities[voterAddress].publicKey).length == 0,
            "Identity already registered"
        );
        
        identities[voterAddress] = Identity(publicKey, identityHash);
        emit IdentityRegistered(voterAddress, identityHash);
    }
    
    /**
     * @notice Retrieve a registered identity's hash.
     * @param user The address of the voter.
     */
    function getIdentity(
        address user
    )
        public
        view
        returns (string memory publicKey, bytes32 identityHash)
    {
        Identity memory identity = identities[user];
        return (identity.publicKey, identity.identityHash);
    }

    /**
     * @notice On-chain authentication (Figure 4)[cite: 314].
     * @dev Verifies the Identity Certificate (piIC) was signed by the IP (owner).
     * @param piIC The Identity Certificate (IP's signature over identityHash)[cite: 315].
     * @param identityHash The hash of the voter's identity.
     */
    function verifyIdentityCertificate(
        bytes memory piIC,
        bytes32 identityHash
    ) public returns (bool) {
        
        // 1. Check that the hash belongs to the person calling the function
        require(identities[msg.sender].identityHash == identityHash, "Hash mismatch");

        // 2. Recreate the prefixed hash (Algorithm 5) [cite: 208-209]
        bytes32 prefixedHash = keccak256(
            abi.encodePacked("\x19Ethereum Signed Message:\n32", identityHash)
        );

        // 3. Split the signature
        (uint8 v, bytes32 r, bytes32 s) = splitSignature(piIC); // [cite: 203, 210]
        
        // 4. Recover the signer and check it against the IP's address (owner)
        address recoveredAddr = ecrecover(prefixedHash, v, r, s); // [cite: 204, 211]
        require(recoveredAddr == owner(), "Verification failed: Invalid signer"); // [cite: 212]

        // 5. Set the voter as authenticated
        isAuthenticated[msg.sender] = true;
        
        emit IdentityVerified(msg.sender);
        return true;
    }

    /**
     * @notice Cast a vote for a specified candidate.
     */
    function castVote(string memory candidate) public {
        require(
            bytes(identities[msg.sender].publicKey).length > 0,
            "You are not registered"
        ); //[cite: 25]
        require(!hasVoted[msg.sender], "You have already voted"); //[cite: 26]

        // --- THIS IS THE CRITICAL FIX ---
        // Voter must have passed on-chain authentication
        require(isAuthenticated[msg.sender], "You are not authenticated");

        require(voteExists(candidate), "Candidate does not exist");

        votes[candidate] += 1;
        hasVoted[msg.sender] = true;
        emit VoteCast(msg.sender, candidate, votes[candidate]);
    }

    // --- HELPER FUNCTIONS (UNCHANGED) ---

    function getVoteCount(
        string memory candidate
    ) public view returns (uint256) {
        require(voteExists(candidate), "Candidate does not exist");
        return votes[candidate];
    }

    function getCandidateCount() public view returns (uint256) {
        return candidates.length;
    }

    function getCandidate(uint256 index) public view returns (string memory) {
        require(index < candidates.length, "Index out of bounds");
        return candidates[index];
    }

    function splitSignature(
        bytes memory sig
    ) internal pure returns (uint8 v, bytes32 r, bytes32 s) {
        require(sig.length == 65, "Invalid signature length"); //[cite: 35]
        assembly {
            r := mload(add(sig, 32))
            s := mload(add(sig, 64))
            v := byte(0, mload(add(sig, 96)))
        }
    }

    function voteExists(string memory candidate) internal view returns (bool) {
        for (uint256 i = 0; i < candidates.length; i++) {
            if (
                keccak256(abi.encodePacked(candidates[i])) ==
                keccak256(abi.encodePacked(candidate))
            ) {
                return true;
            }
        }
        return false;
    }
}