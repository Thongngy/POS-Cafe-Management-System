import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

export const AdminOnly = requireRole(['ADMIN']);
export const WaiterOrAdmin = requireRole(['ADMIN', 'WAITER']);
export const CashierOrAdmin = requireRole(['ADMIN', 'CASHIER']);
export const StaffAccess = requireRole(['ADMIN', 'CASHIER', 'WAITER']);
