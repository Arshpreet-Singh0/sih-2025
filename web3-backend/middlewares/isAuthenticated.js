const jwt = require('jsonwebtoken');

const isAuthenticated = async (
  req,
  res,
  next
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    console.log(decoded);

    if(!decoded){
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    

    // // Optionally, fetch user from DB
    // const user = await prisma.user.findUnique({
    //   where: { id: decoded.id },
    // });

    // if (!user) {
    //   return res.status(401).json({ message: 'User not found' });
    // }

    // Attach user to request object
    // req.user = user;
    req.userId = decoded.userId;

    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = isAuthenticated;