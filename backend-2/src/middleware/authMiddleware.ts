import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import UserModel, { IUser } from '../models/UserModel.js';

// Extend the default Express Request interface
export interface ProtectedRequest extends Request {
    user?: IUser;
}

export const protect = async (req: ProtectedRequest, res: Response, next: NextFunction) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            
            token = req.headers.authorization.split(' ')[1].trim();
                        
            const decoded: any = jwt.verify(token, process.env.JWT_SECRET as string);

            const authUser = await UserModel.findById(decoded.id).select('-password');
           
            if (!authUser) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            next();
        } catch (error) {
            console.error("Error occured in middleware:",error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};