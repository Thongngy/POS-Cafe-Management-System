"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffAccess = exports.CashierOrAdmin = exports.WaiterOrAdmin = exports.AdminOnly = exports.requireRole = void 0;
const express_1 = require("express");
const auth_1 = require("./auth");
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'User not authenticated' });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Insufficient permissions' });
        }
        next();
    };
};
exports.requireRole = requireRole;
exports.AdminOnly = (0, exports.requireRole)(['ADMIN']);
exports.WaiterOrAdmin = (0, exports.requireRole)(['ADMIN', 'WAITER']);
exports.CashierOrAdmin = (0, exports.requireRole)(['ADMIN', 'CASHIER']);
exports.StaffAccess = (0, exports.requireRole)(['ADMIN', 'CASHIER', 'WAITER']);
//# sourceMappingURL=roleGuard.js.map