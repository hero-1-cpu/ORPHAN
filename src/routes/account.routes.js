import { Router } from "express";
import { 
  deleteAccount, 
  registerUser, 
  login, 
  updateAccount, 
  logoutUser, 
  refreshAccessToken, 
  getUserById,
  getUserAnalytics,
  getUserVideosAnalytics,
  getViewsChartData,
  getTrafficSources,
  getDeviceBreakdown,
  getEarningsData,
  GetWatchHistory, 
  addToWatchHistory
} from "../controllers/account.controller.js";
import { upload } from "../middlewares/multer.middleware.js"
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router()

// ==================== Auth Routes ====================
router.route("/signup").post(registerUser)
router.route("/login").post(login)
router.route("/logout").post(verifyJWT, logoutUser)
router.route("/refreshtoken").post(refreshAccessToken)

// ==================== Account Management Routes ====================
router.route("/delete/:id").delete(verifyJWT, deleteAccount)
router.route("/update/:id").put(verifyJWT, upload.single("avatar"), updateAccount)
router.route("/userData/:id").get(getUserById)

// ==================== Analytics Routes ====================
router.route("/analytics/:userId").get(verifyJWT, getUserAnalytics)
router.route("/analytics-videos/:userId").get(verifyJWT, getUserVideosAnalytics)
router.route("/analytics-views/:userId").get(verifyJWT, getViewsChartData)
router.route("/analytics-traffic/:userId").get(verifyJWT, getTrafficSources)
router.route("/analytics-devices/:userId").get(verifyJWT, getDeviceBreakdown)
router.route("/analytics-earnings/:userId").get(verifyJWT, getEarningsData)

// ==================== Watch History Routes ====================
router.route("/history").get(verifyJWT, GetWatchHistory)
router.route("/addToHistory/:id").put(verifyJWT, addToWatchHistory)

export default router