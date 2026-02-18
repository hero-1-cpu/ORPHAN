import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { newUser } from "../models/account.model.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
  try {
    // Get token from Authorization header or cookies
    const token = 
      req.cookies?.accessToken || 
      req.header("Authorization")?.replace("Bearer ", "");

    console.log('🔐 Auth Middleware - Token received:', !!token);
    
    if (!token) {
      throw new ApiError(401, "No token provided - Unauthorized request");
    }

    // Use the SAME secret as in your controller
    const decodedToken = jwt.verify(token, process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET);
    
    console.log('✅ Token decoded successfully:', decodedToken);

    const user = await newUser.findById(decodedToken?.id || decodedToken?._id).select("-password -refreshToken");

    if (!user) {
      throw new ApiError(401, "Invalid Access Token - User not found");
    }

    console.log('✅ User found:', user._id);
    req.user = user;
    next();
  } catch (error) {
    console.error('❌ Auth error:', error.message);
    throw new ApiError(401, error?.message || "Invalid access token");
  }
});
