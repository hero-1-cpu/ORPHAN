import { Video } from "../models/video.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import mongoose from "mongoose";


// ********------------------video upload-------------------********

const publishAVideo = asyncHandler(async (req, res) => {
  const { title, description } = req.body;
  const thumbnailFile = req.files?.thumbnail?.[0];
  const videoFile = req.files?.videoFile?.[0];

  console.log('📤 publishAVideo called');
  console.log('  Title:', title);
  console.log('  Owner:', req.user._id);

  if (!title || !description || !thumbnailFile || !videoFile) {
    throw new ApiError(400, "All fields are required, including thumbnail and video files");
  }

  try {
    const thumbnailFilePath = await uploadOnCloudinary(thumbnailFile.path);
    const videoFilePath = await uploadOnCloudinary(videoFile.path);

    if (!thumbnailFilePath || !videoFilePath) {
      throw new ApiError(400, "File upload problem");
    }

    const video = await Video.create({
      title,
      description,
      thumbnail: thumbnailFilePath.url,
      videoFile: videoFilePath.url,
      owner: req.user._id,
      views: 0
    });

    console.log('✅ Video published:', video._id);

    return res.status(201).json(new ApiResponse(201, video, "Video published successfully"));
  } catch (error) {
    console.error('❌ Error publishing video:', error.message);
    throw new ApiError(500, error.message || "Failed to publish video");
  }
});

// ********------------------all video find-------------------********

const getAllVideos = asyncHandler(async (req, res) => {
  try {
    console.log('📹 getAllVideos called');
    console.log('  User ID:', req.user._id);

    // Fetch all videos and populate owner details
    const videos = await Video.find()
      .populate({
        path: 'owner',
        select: 'name avatar email subscribers'
      })
      .sort({ createdAt: -1 });

    console.log('✅ Videos fetched:', videos.length);

    return res.status(200).json(
      new ApiResponse(
        200,
        videos,
        videos.length > 0
          ? `${videos.length} videos fetched successfully`
          : "No videos available"
      )
    );
  } catch (error) {
    console.error('❌ Error fetching videos:', error.message);
    throw new ApiError(500, error.message || "Failed to fetch videos");
  }
});

// ********------------------all User video find-------------------********

const getAllUserVideos = asyncHandler(async (req, res) => {
  const { owner } = req.params;

  console.log('📹 getAllUserVideos called for owner:', owner);

  if (!owner) {
    throw new ApiError(400, "Owner ID is required");
  }

  if (!mongoose.Types.ObjectId.isValid(owner)) {
    throw new ApiError(400, "Invalid owner ID");
  }

  try {
    const userVideos = await Video.find({ owner })
      .populate({
        path: 'owner',
        select: 'name avatar email subscribers'
      })
      .sort({ createdAt: -1 });

    console.log('✅ User videos fetched:', userVideos.length);

    if (!userVideos.length) {
      return res.status(200).json(new ApiResponse(200, [], "No videos found for this user"));
    }

    return res.status(200).json(new ApiResponse(200, userVideos, "User videos fetched successfully"));
  } catch (error) {
    console.error('❌ Error fetching user videos:', error.message);
    throw new ApiError(500, error.message || "Failed to fetch user videos");
  }
});

// ********------------------delete video by id-------------------********

const deleteVideoById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  console.log('🗑️ deleteVideoById called');
  console.log('  Video ID:', id);
  console.log('  User ID:', userId);

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid video ID");
  }

  const video = await Video.findById(id);

  if (!video) {
    throw new ApiError(404, "Video not found");
  }

  // Check if the logged-in user is the owner of the video
  if (video.owner.toString() !== userId.toString()) {
    throw new ApiError(403, "You are not authorized to delete this video");
  }

  await Video.findByIdAndDelete(id);

  console.log('✅ Video deleted:', id);

  return res.status(200).json(new ApiResponse(200, null, "Video deleted successfully"));
});

// ********------------------video data by id-------------------********

const VideoDataById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  console.log('📺 VideoDataById called for:', id);

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid video ID");
  }

  try {
    const video = await Video.findById(id)
      .populate({
        path: 'owner',
        select: 'name avatar email subscribers'
      });

    if (!video) {
      throw new ApiError(404, "Video not found");
    }

    console.log('✅ Video data retrieved:', id);

    return res.status(200).json(new ApiResponse(200, video, "Video fetched successfully"));
  } catch (error) {
    console.error('❌ Error fetching video data:', error.message);
    throw new ApiError(500, error.message || "Failed to fetch video data");
  }
});

// -------------------------views increment---------------------------

const viewsIncrement = asyncHandler(async (req, res) => {
  const { id } = req.params;

  console.log('���� viewsIncrement called for:', id);

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid video ID");
  }

  try {
    const video = await Video.findById(id);

    if (!video) {
      throw new ApiError(404, "Video not found");
    }

    // Increment views
    if (typeof video.incrementViews === 'function') {
      await video.incrementViews();
    } else {
      // Fallback if incrementViews is not defined
      video.views = (video.views || 0) + 1;
      await video.save();
    }

    console.log('✅ Views incremented to:', video.views);

    return res.status(200).json(new ApiResponse(200, video, "Video Views Updated"));
  } catch (error) {
    console.error('❌ Error incrementing views:', error.message);
    throw new ApiError(500, error.message || "Failed to increment views");
  }
});

export {
  publishAVideo,
  getAllVideos,
  getAllUserVideos,
  deleteVideoById,
  VideoDataById,
  viewsIncrement
};