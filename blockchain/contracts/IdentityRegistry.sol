// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title IdentityRegistry - privacy preserving DID anchor registry
/// @notice Stores only keccak256 anchors (no PII). One anchor per wallet, updatable by wallet owner.
contract IdentityRegistry {
    event Registered(address indexed user, bytes32 anchor);
    event Updated(address indexed user, bytes32 oldAnchor, bytes32 newAnchor);

    mapping(address => bytes32) private _anchorOf;

    function anchorOf(address user) external view returns (bytes32) {
        return _anchorOf[user];
    }

    function register(bytes32 anchor) external {
        require(anchor != bytes32(0), "invalid anchor");
        require(_anchorOf[msg.sender] == bytes32(0), "already registered");
        _anchorOf[msg.sender] = anchor;
        emit Registered(msg.sender, anchor);
    }

    function update(bytes32 newAnchor) external {
        require(newAnchor != bytes32(0), "invalid anchor");
        bytes32 oldAnchor = _anchorOf[msg.sender];
        require(oldAnchor != bytes32(0), "not registered");
        _anchorOf[msg.sender] = newAnchor;
        emit Updated(msg.sender, oldAnchor, newAnchor);
    }
}
