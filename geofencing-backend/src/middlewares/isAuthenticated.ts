import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface AuthRequest extends Request {
  user?: any;
}

export const isAuthenticated = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');

    // // Optionally, fetch user from DB
    // const user = await prisma.user.findUnique({
    //   where: { id: decoded.id },
    // });

    // if (!user) {
    //   return res.status(401).json({ message: 'User not found' });
    // }

    // Attach user to request object
    // req.user = user;

    next();
  } catch (error: any) {
    console.error(error);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
