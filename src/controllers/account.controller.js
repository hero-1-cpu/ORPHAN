import { newUser } from "../models/account.model.js";
import { Video } from "../models/video.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

// ------------------ Generate Tokens ------------------
const generateAccessAndRefreshTokens = async (userId) => {
  const user = await newUser.findById(userId);
  if (!user) throw new Error("User not found");

  const accessToken = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );

  const refreshToken = jwt.sign(
    { id: user._id },
    process.env.REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_EXPIRES_IN || "7d" }
  );

  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken, refreshToken };
};

// ------------------ Register User ------------------
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const existingUser = await newUser.findOne({ $or: [{ name }, { email }] });
  if (existingUser) throw new ApiError(409, "User with email or username already exists");

  const avatar =
    "https://res.cloudinary.com/drr9bsrar/image/upload/v1716498256/egt2sufg3qzyn1ofws9t.jpg";

  const user = await newUser.create({ name, email, password, avatar });

  return res.status(201).json(new ApiResponse(200, user, "User created successfully"));
});

// ------------------ Login User ------------------
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) throw new ApiError(400, "All fields are required");

  const user = await newUser.findOne({ email });
  if (!user) throw new ApiError(404, "User does not exist");

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) throw new ApiError(400, "Invalid password");

  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);
  const loggedInUser = await newUser.findById(user._id).select("-refreshToken");

  const options = { httpOnly: true, secure: false }; // secure: false for localhost

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(200, { user: loggedInUser, accessToken, refreshToken }, "User logged in successfully"));
});

// ------------------ Logout User ------------------
const logoutUser = asyncHandler(async (req, res) => {
  await newUser.findByIdAndUpdate(req.user._id, { refreshToken: undefined });

  const options = { httpOnly: true, secure: false }; // secure: false for localhost

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out successfully"));
});

// ------------------ Refresh Access Token ------------------
const refreshAccessToken = asyncHandler(async (req, res) => {
  try {
    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) throw new ApiError(401, "Unauthorized request");

    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_SECRET);
    const user = await newUser.findById(decodedToken.id);
    if (!user) throw new ApiError(401, "Invalid token");

    if (incomingRefreshToken !== user.refreshToken)
      throw new ApiError(401, "Refresh token is expired or used");

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

    const options = { httpOnly: true, secure: false }; // secure: false for localhost

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", refreshToken, options)
      .json(new ApiResponse(200, { accessToken, refreshToken }, "Refresh token generated"));
  } catch (error) {
    throw new ApiError(401, "Invalid refresh token");
  }
});

// ------------------ Update User ------------------
const updateAccount = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) throw new ApiError(400, "All fields are required");

  let avatarName;
  if (req.file) avatarName = await uploadOnCloudinary(req.file.path);

  const updateData = { name, email, password };
  if (avatarName) updateData.avatar = avatarName.url;

  const user = await newUser.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true });

  return res.status(200).json(new ApiResponse(200, user, "Account details updated successfully"));
});

// ------------------ Delete User ------------------
const deleteAccount = asyncHandler(async (req, res) => {
  const user = await newUser.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, "User not found");

  return res.status(200).json({ success: true, message: "Account deleted successfully" });
});

// ------------------ Get User By ID ------------------
const getUserById = asyncHandler(async (req, res) => {
  const user = await newUser.findById(req.params.id).select("-password -refreshToken");
  if (!user) throw new ApiError(404, "User not found");

  return res.status(200).json(new ApiResponse(200, user, "User data retrieved successfully"));
});

// ==================== ANALYTICS ENDPOINTS ====================

// ------------------ Get User Analytics Dashboard ------------------
const getUserAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.params.userId;
  const { timeRange = "month" } = req.query;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  // Calculate date range
  const now = new Date();
  let startDate;

  if (timeRange === "week") {
    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (timeRange === "month") {
    startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (timeRange === "year") {
    startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
  }

  // Get user's videos
  const videos = await Video.find({ owner: userId }).select(
    "title views likes comments createdAt thumbnail"
  );

  if (!videos || videos.length === 0) {
    return res.status(200).json(
      new ApiResponse(200, {
        totalViews: 0,
        totalLikes: 0,
        totalComments: 0,
        totalVideos: 0,
        subscribers: 0,
        engagementRate: 0,
        avgViewDuration: 0,
      }, "Analytics data retrieved successfully")
    );
  }

  // Calculate stats
  const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);
  const totalLikes = videos.reduce((sum, video) => sum + (video.likes || 0), 0);
  const totalComments = videos.reduce((sum, video) => sum + (video.comments || 0), 0);
  const totalVideos = videos.length;
  const engagementRate = totalViews > 0 ? ((totalLikes + totalComments) / totalViews * 100).toFixed(2) : 0;

  // Get user subscriber count
  const user = await newUser.findById(userId).select("subscribers");
  const subscribers = user?.subscribers?.length || 0;

  // Get videos created in the time range
  const videosInRange = videos.filter(
    (video) => new Date(video.createdAt) >= startDate
  );

  const analyticsData = {
    totalViews,
    totalLikes,
    totalComments,
    totalVideos,
    subscribers,
    engagementRate,
    avgViewDuration: 4.5, // Mock value - update if you track this
    videosInRange: videosInRange.length,
    timeRange,
    startDate,
  };

  return res.status(200).json(
    new ApiResponse(200, analyticsData, "Analytics retrieved successfully")
  );
});

// ------------------ Get User's Videos for Analytics ------------------
const getUserVideosAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.params.userId;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const videos = await Video.find({ owner: userId })
    .select("title views likes comments createdAt thumbnail duration")
    .sort({ views: -1 })
    .limit(10);

  const videoAnalytics = videos.map((video) => ({
    _id: video._id,
    title: video.title,
    views: video.views || 0,
    likes: video.likes || 0,
    comments: video.comments || 0,
    engagement: video.views > 0 ? (((video.likes || 0) + (video.comments || 0)) / video.views * 100).toFixed(2) : 0,
    estimatedEarnings: ((video.views || 0) * 0.01).toFixed(2), // $0.01 per view (mock)
    thumbnail: video.thumbnail,
    duration: video.duration,
    createdAt: video.createdAt,
  }));

  return res.status(200).json(
    new ApiResponse(200, videoAnalytics, "Video analytics retrieved successfully")
  );
});

// ------------------ Get Views Data for Chart ------------------
const getViewsChartData = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.params.userId;
  const { timeRange = "month" } = req.query;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const videos = await Video.find({ owner: userId });

  // Generate data for last 7 days
  const data = [];
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dayName = days[date.getDay()];

    const viewsForDay = videos.reduce((sum, video) => {
      const videoDate = new Date(video.createdAt);
      if (videoDate.toDateString() === date.toDateString()) {
        return sum + (video.views || 0);
      }
      return sum;
    }, 0);

    data.push({
      day: dayName,
      views: viewsForDay,
      date: date.toISOString().split('T')[0],
    });
  }

  return res.status(200).json(
    new ApiResponse(200, data, "Views chart data retrieved successfully")
  );
});

// ------------------ Get Traffic Sources ------------------
const getTrafficSources = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.params.userId;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  // Mock traffic sources - update with real referrer tracking
  const trafficSources = [
    { source: "YouTube Search", percentage: 35 },
    { source: "Suggested Videos", percentage: 28 },
    { source: "External Links", percentage: 18 },
    { source: "Direct", percentage: 12 },
    { source: "Other", percentage: 7 },
  ];

  return res.status(200).json(
    new ApiResponse(200, trafficSources, "Traffic sources retrieved successfully")
  );
});

// ------------------ Get Device Breakdown ------------------
const getDeviceBreakdown = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.params.userId;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  // Get total views
  const videos = await Video.find({ owner: userId });
  const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);

  // Mock device breakdown - update with real device tracking
  const deviceBreakdown = [
    {
      device: "Desktop",
      percentage: 45,
      users: Math.floor(totalViews * 0.45),
    },
    {
      device: "Mobile",
      percentage: 42,
      users: Math.floor(totalViews * 0.42),
    },
    {
      device: "Tablet",
      percentage: 13,
      users: Math.floor(totalViews * 0.13),
    },
  ];

  return res.status(200).json(
    new ApiResponse(200, deviceBreakdown, "Device breakdown retrieved successfully")
  );
});

// ------------------ Get Earnings Data ------------------
const getEarningsData = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.params.userId;
  const { timeRange = "month" } = req.query;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }

  const videos = await Video.find({ owner: userId });

  // Calculate earnings (mock: $0.01 per view)
  const totalViews = videos.reduce((sum, video) => sum + (video.views || 0), 0);
  const totalEarnings = (totalViews * 0.01).toFixed(2);

  // Calculate daily earnings for the time range
  const now = new Date();
  let startDate;

  if (timeRange === "week") {
    startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (timeRange === "month") {
    startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (timeRange === "year") {
    startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
  }

  const earningsData = {
    totalEarnings: parseFloat(totalEarnings),
    totalViews,
    avgViewValue: totalViews > 0 ? (totalEarnings / totalViews).toFixed(4) : 0,
    timeRange,
    pendingWithdrawal: (parseFloat(totalEarnings) * 0.8).toFixed(2), // 80% available for withdrawal
    withdrawn: (parseFloat(totalEarnings) * 0.2).toFixed(2), // 20% already withdrawn
  };

  return res.status(200).json(
    new ApiResponse(200, earningsData, "Earnings data retrieved successfully")
  );
});

// ==================== WATCH HISTORY ====================

// ------------------ Watch History ------------------
const GetWatchHistory = asyncHandler(async (req, res) => {
  const user = await newUser.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(req.user._id) } },
    {
      $lookup: {
        from: "videos",
        localField: "watchHistory",
        foreignField: "_id",
        as: "watchHistory",
        pipeline: [
          {
            $lookup: {
              from: "newusers",
              localField: "owner",
              foreignField: "_id",
              as: "owner",
              pipeline: [{ $project: { name: 1, avatar: 1 } }],
            },
          },
          { $addFields: { owner: { $first: "$owner" } } },
        ],
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, user[0]?.watchHistory || [], "Watch history fetched successfully"));
});

// ------------------ Add to Watch History ------------------
const addToWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) throw new ApiError(400, "Invalid video ID");

  const video = await Video.findById(id);
  if (!video) throw new ApiError(404, "Video not found");

  const user = await newUser.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  if (!user.watchHistory.includes(id)) {
    user.watchHistory.push(id);
    await user.save();
  }

  return res.status(200).json(new ApiResponse(200, user.watchHistory, "Video added to watch history successfully"));
});

export {
  registerUser,
  login,
  logoutUser,
  refreshAccessToken,
  updateAccount,
  deleteAccount,
  getUserById,
  getUserAnalytics,
  getUserVideosAnalytics,
  getViewsChartData,
  getTrafficSources,
  getDeviceBreakdown,
  getEarningsData,
  GetWatchHistory,
  addToWatchHistory,
};