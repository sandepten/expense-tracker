import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { User, IUser } from "../models/user.model.js";

interface TokenPayload {
  userId: string;
}

const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as string,
  } as jwt.SignOptions);
};

export const authService = {
  async signup(email: string, password: string, name: string) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw { status: 400, message: "Email already registered" };
    }

    const user = await User.create({ email, password, name });
    const token = generateToken(user._id.toString());

    return {
      user: { id: user._id, email: user.email, name: user.name },
      token,
    };
  },

  async login(email: string, password: string) {
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      throw { status: 401, message: "Invalid email or password" };
    }

    const token = generateToken(user._id.toString());

    return {
      user: { id: user._id, email: user.email, name: user.name },
      token,
    };
  },

  verifyToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, config.jwtSecret) as TokenPayload;
    } catch {
      throw { status: 401, message: "Invalid or expired token" };
    }
  },
};
