const express = require('express');
const Route = express.Router();
const cors = require('cors');
const lockSchema = require('../model/lockSchema');

// Cross-Origin configuration
const corsOptionsDelegate = function (req, callback) {
    const corsOptions = { origin: true };
    callback(null, corsOptions);
};

const LOCK_TTL_MS = 120000; // 2 minutes (4x the 30s heartbeat interval)

// Acquire a lock
Route.route("/acquire").post(cors(corsOptionsDelegate), async (req, res) => {
    const { documentId, collectionName, lockedBy } = req.body;
    
    if (!documentId || !collectionName || !lockedBy) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    try {
        // Expiration time: 120 seconds from now
        const expiresAt = new Date(Date.now() + LOCK_TTL_MS);

        // Check if an active lock exists
        const existingLock = await lockSchema.findOne({ documentId, collectionName });
        
        if (existingLock) {
            const isSameUser = existingLock.lockedBy === lockedBy;
            const isUnknownUserPlaceholder = existingLock.lockedBy && existingLock.lockedBy.startsWith("Unknown User");
            const sameSessionMatch = (function() {
                if (!existingLock.lockedBy || !lockedBy) return false;
                const matchExisting = existingLock.lockedBy.match(/\(([^)]+)\)$/);
                const matchNew = lockedBy.match(/\(([^)]+)\)$/);
                return matchExisting && matchNew && matchExisting[1] === matchNew[1];
            })();

            // If the same user holds the lock, or it was acquired under 'Unknown User' before user load, or same tab session, extend/update it
            if (isSameUser || isUnknownUserPlaceholder || sameSessionMatch) {
                existingLock.lockedBy = lockedBy;
                existingLock.expiresAt = expiresAt;
                await existingLock.save();
                return res.status(200).json({ msg: "Lock extended", lock: existingLock });
            } else {
                return res.status(409).json({ error: `This document is currently being edited by ${existingLock.lockedBy}.` });
            }
        }

        // Create new lock
        const newLock = await lockSchema.create({ documentId, collectionName, lockedBy, expiresAt });
        res.status(200).json({ msg: "Lock acquired", lock: newLock });

    } catch (err) {
        // If duplicate key error (11000) occurs, someone else just grabbed it
        if (err.code === 11000) {
            return res.status(409).json({ error: "This document is currently being edited by another user." });
        }
        res.status(500).json({ error: err.message });
    }
});

// Heartbeat to extend a lock (auto-reacquires if TTL expired and no one else holds it)
Route.route("/heartbeat").post(cors(corsOptionsDelegate), async (req, res) => {
    const { documentId, collectionName, lockedBy } = req.body;

    if (!documentId || !collectionName || !lockedBy) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    try {
        const expiresAt = new Date(Date.now() + LOCK_TTL_MS);
        
        // Find the exact lock
        let lock = await lockSchema.findOneAndUpdate(
            { documentId, collectionName, lockedBy },
            { $set: { expiresAt: expiresAt } },
            { new: true }
        );

        if (!lock) {
            // Check if existing lock exists with Unknown User or same session ID
            const existingLock = await lockSchema.findOne({ documentId, collectionName });
            if (existingLock) {
                const sameSessionMatch = (function() {
                    if (!existingLock.lockedBy || !lockedBy) return false;
                    const matchExisting = existingLock.lockedBy.match(/\(([^)]+)\)$/);
                    const matchNew = lockedBy.match(/\(([^)]+)\)$/);
                    return matchExisting && matchNew && matchExisting[1] === matchNew[1];
                })();
                if ((existingLock.lockedBy && existingLock.lockedBy.startsWith("Unknown User")) || sameSessionMatch) {
                    existingLock.lockedBy = lockedBy;
                    existingLock.expiresAt = expiresAt;
                    await existingLock.save();
                    return res.status(200).json({ msg: "Heartbeat successful", lock: existingLock });
                }
                return res.status(409).json({ error: `Lock lost. Document is now being edited by ${existingLock.lockedBy}.` });
            } else {
                // No one else holds the lock (e.g., TTL expired during brief lag/sleep) — silently re-acquire
                try {
                    const reacquired = await lockSchema.create({ documentId, collectionName, lockedBy, expiresAt });
                    return res.status(200).json({ msg: "Lock re-acquired on heartbeat", lock: reacquired });
                } catch (createErr) {
                    if (createErr.code === 11000) {
                        const holder = await lockSchema.findOne({ documentId, collectionName });
                        const holderName = holder?.lockedBy || 'another user';
                        return res.status(409).json({ error: `This document is currently being edited by ${holderName}.` });
                    }
                    throw createErr;
                }
            }
        }

        res.status(200).json({ msg: "Heartbeat successful", lock });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Release a lock
Route.route("/release").post(cors(corsOptionsDelegate), async (req, res) => {
    const { documentId, collectionName, lockedBy, force } = req.body;

    try {
        if (force === true) {
            const { isAdminOrCEO } = require('../Middleware/auth');
            if (!isAdminOrCEO(req.user)) {
                return res.status(403).json({ error: 'Forbidden: Admin or CEO required to force release locks' });
            }
            await lockSchema.deleteMany({ documentId, collectionName });
            return res.status(200).json({ msg: "Lock force released" });
        }
        const authUser = req.user && req.user.employeeName ? String(req.user.employeeName).trim() : '';
        if (authUser) {
            const escaped = authUser.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const ownerFilter = lockedBy && (lockedBy === authUser || lockedBy.startsWith(`${authUser} (`))
                ? { lockedBy }
                : { lockedBy: { $regex: new RegExp(`^${escaped}( \\([^)]+\\))?$`) } };
            await lockSchema.deleteMany({ documentId, collectionName, ...ownerFilter });
        } else if (lockedBy) {
            await lockSchema.deleteMany({ documentId, collectionName, lockedBy });
        }
        res.status(200).json({ msg: "Lock released" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Force-release any lock on a document
Route.route("/force-release").post(cors(corsOptionsDelegate), async (req, res) => {
    const { isAdminOrCEO } = require('../Middleware/auth');
    if (!isAdminOrCEO(req.user)) {
        return res.status(403).json({ error: 'Forbidden: Admin or CEO required to force release locks' });
    }
    const { documentId, collectionName } = req.body;
    try {
        await lockSchema.deleteMany({ documentId, collectionName });
        res.status(200).json({ msg: "All locks force released" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = Route;
