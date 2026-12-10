//CHATGPT

import type { Request, Response, NextFunction } from "express";

const admin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (req.session.role !== "admin") {
    res.status(401).json({
      message: "Unauthorized"
    });
    return;
  }

  next();
};

export default admin;