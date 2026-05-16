# Security Specification - Kran Application

## Data Invariants
1. A user profile (`/users/{userId}`) can only be created by the user with that matching UID.
2. The `userId` field within a user document must match the document ID and the `request.auth.uid`.
3. The `totalCargoMoved` score can only be incremented by the owner of the document.
4. `totalCargoMoved` must be an integer >= 0.

## The "Dirty Dozen" Payloads (Deny cases)
1. Creating a user profile for a different UID.
2. Updating `totalCargoMoved` to a negative number.
3. Updating `totalCargoMoved` by someone other than the owner.
4. Setting a massive string (>1KB) as `username`.
5. Modifying `userId` after creation.
6. Deleting someone else's user profile.
7. Creating a user profile without being signed in.
8. Listing all users without proper relational boundaries (everyone can see the leaderboard, but we should ensure it's ordered and filtered as expected).
9. Updating `photoURL` with an invalid URL format (though rules are limited, we can check size).
10. Attempting to update `updatedAt` to a past timestamp (should be `request.time`).
11. Adding a "ghost field" like `isAdmin: true` during update.
12. Updating `username` to an empty string.

## Red Team Conflict Report
- Identity Spoofing: Prevented by `userId == request.auth.uid`.
- State Shortcutting: N/A for this simple score tracker, but `totalCargoMoved` is protected.
- Resource Poisoning: Prevented by size limits on strings.
- Shadow Updates: Prevented by `affectedKeys().hasOnly()`.
