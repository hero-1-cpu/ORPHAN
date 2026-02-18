import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';

function Video() {
  const { id } = useParams();
  const [videoData, setVideoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [recommendedVideos, setRecommendedVideos] = useState([]);
  const [activeTab, setActiveTab] = useState('details');
  const [showShareMenu, setShowShareMenu] = useState(false);

  const authStatus = useSelector((state) => state.auth.status);
  const authUser = useSelector((state) => state.auth.user);
  const videoRef = useRef(null);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long' };
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, options);
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
    return `${Math.floor(seconds / 2592000)}mo ago`;
  };

  // Fetch Video Data
  useEffect(() => {
    const fetchVideoData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/v1/videos/videoData/${id}`);
        setVideoData(response.data.data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVideoData();
  }, [id]);

  // Increment View Count
  useEffect(() => {
    if (videoData?.id) {
      const incrementViewCount = async () => {
        try {
          await axios.put(`/api/v1/videos/incrementView/${id}`);
        } catch (error) {
          console.error('Error incrementing view count:', error);
        }
      };
      incrementViewCount();
    }
  }, [id, videoData]);

  // Add to Watch History
  useEffect(() => {
    if (authStatus && videoData?.id) {
      const addToWatchHistory = async () => {
        try {
          await axios.put(`/api/v1/account/addToHistory/${id}`);
        } catch (error) {
          console.error('Error adding to history:', error);
        }
      };
      addToWatchHistory();
    }
  }, [id, authStatus, videoData]);

  // Fetch Creator Data
  useEffect(() => {
    if (videoData?.owner) {
      const fetchUser = async () => {
        try {
          const response = await axios.get(`/api/v1/account/userData/${videoData.owner}`);
          setUserData(response.data.data);
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      };
      fetchUser();
    }
  }, [videoData]);

  // Fetch Recommended Videos
  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const response = await axios.get(`/api/v1/videos/allVideo?limit=8`);
        setRecommendedVideos(response.data.data?.filter(v => v._id !== id) || []);
      } catch (error) {
        console.error('Error fetching recommended videos:', error);
      }
    };
    fetchRecommended();
  }, [id]);

  const handleLike = async () => {
    if (!authStatus) {
      alert('Please login to like videos');
      return;
    }
    setIsLiked(!isLiked);
    // Add API call here
  };

  const handleSave = async () => {
    if (!authStatus) {
      alert('Please login to save videos');
      return;
    }
    setIsSaved(!isSaved);
  };

  const handleSubscribe = async () => {
    if (!authStatus) {
      alert('Please login to subscribe');
      return;
    }
    setIsSubscribed(!isSubscribed);
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setCommentLoading(true);
      const token = localStorage.getItem('token');

      // Mock comment addition - replace with actual API
      const newCommentObj = {
        id: Date.now(),
        author: authUser?.name || 'Anonymous',
        authorImage: authUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Default',
        text: newComment,
        createdAt: new Date().toISOString(),
        likes: 0
      };

      setComments([newCommentObj, ...comments]);
      setNewComment("");
    } catch (err) {
      console.error('Error adding comment:', err);
    } finally {
      setCommentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-screen bg-gradient-to-b from-gray-900 to-black flex items-center justify-center">
        <div className="text-center">
          <svg
            className="w-16 h-16 text-violet-600 animate-spin mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-white font-bold text-lg">Loading amazing content...</p>
        </div>
      </div>
    );
  }

  if (error || !videoData) {
    return (
      <div className="w-full h-screen bg-black flex items-center justify-center">
        <div className="text-center text-white">
          <p className="text-4xl mb-4">❌</p>
          <p className="text-2xl font-bold mb-2">Video Not Found</p>
          <p className="text-gray-400">{error || 'This video is no longer available'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-black text-white min-h-screen">
      {/* Video Player Container */}
      <div className="max-w-7xl mx-auto">
        {/* Main Video Player with Premium UI */}
        <div className="relative w-full bg-black overflow-hidden group">
          <div style={{ paddingBottom: '56.25%' }} className="relative">
            <video
              ref={videoRef}
              controls
              controlsList="nodownload"
              className="absolute top-0 left-0 w-full h-full"
              poster={videoData.thumbnail}
            >
              <source src={videoData.videoFile} type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            {/* Video Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          {/* Main Content - 2/3 Width */}
          <div className="lg:col-span-2 space-y-8">
            {/* Video Title & Info */}
            <div className="space-y-4">
              <h1 className="text-3xl lg:text-4xl font-black text-white leading-tight">
                {videoData.title}
              </h1>

              {/* Video Stats Row */}
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                    <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                  </svg>
                  {formatNumber(videoData.views || 0)} views
                </span>
                <span>•</span>
                <span>{getTimeAgo(videoData.createdAt)}</span>
                <span>•</span>
                <span className="bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1 rounded-full text-xs font-bold">
                  {videoData.category}
                </span>
              </div>

              {/* Creator Info & Actions */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-6 border-t border-b border-gray-700">
                {/* Creator Profile */}
                <div className="flex items-center gap-4">
                  {userData ? (
                    <>
                      <img
                        src={userData.avatar}
                        alt={userData.name}
                        className="w-14 h-14 rounded-full object-cover border-2 border-violet-600"
                      />
                      <div>
                        <p className="font-bold text-white text-lg">{userData.name}</p>
                        <p className="text-sm text-gray-400">
                          {formatNumber(userData.subscribers || 0)} subscribers
                        </p>
                      </div>
                      <button
                        onClick={handleSubscribe}
                        className={`ml-4 px-6 py-2 rounded-full font-bold transition-all ${
                          isSubscribed
                            ? 'bg-gray-700 text-white hover:bg-gray-600'
                            : 'bg-red-600 text-white hover:bg-red-700 shadow-lg'
                        }`}
                      >
                        {isSubscribed ? '✓ Subscribed' : '+ Subscribe'}
                      </button>
                    </>
                  ) : (
                    <div className="animate-pulse">Loading creator...</div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleLike}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all ${
                      isLiked
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                    }`}
                  >
                    <svg className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h-2V5h-2v5H8l4-4 4 4zM7 15h10v2H7z" />
                    </svg>
                    {formatNumber(videoData.likes || 0)}
                  </button>

                  <button
                    onClick={handleSave}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all ${
                      isSaved
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                    }`}
                  >
                    <svg className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 19V5z" />
                    </svg>
                    Save
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setShowShareMenu(!showShareMenu)}
                      className="flex items-center gap-2 px-4 py-2 rounded-full font-bold bg-gray-800 hover:bg-gray-700 transition-all"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C9.589 12.43 10 11.129 10 9.5 10 5.916 7.313 3 4 3s-6 2.916-6 6.5S.687 16 4 16c1.911 0 3.584-.756 4.734-2z" />
                      </svg>
                      Share
                    </button>

                    {showShareMenu && (
                      <div className="absolute right-0 mt-2 w-48 bg-gray-900 rounded-lg shadow-xl border border-gray-700 z-10">
                        <button className="w-full text-left px-4 py-2 hover:bg-gray-800 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M12.232 4.232a2.5 2.5 0 013.536 3.536l-1.225 1.224a.75.75 0 001.061 1.06l1.224-1.224a4 4 0 00-5.656-5.656l-3 3a4 4 0 00.744 6.328.75.75 0 10.992-1.084A2.5 2.5 0 019.232 4.232zM7.768 15.768a2.5 2.5 0 013.536-3.536l1.225 1.224a.75.75 0 001.06-1.061l-1.224-1.224a4 4 0 00-5.656 5.656l3-3a4 4 0 00-.744-6.328.75.75 0 10-.992 1.084A2.5 2.5 0 017.768 15.768z" /></svg>
                          Copy Link
                        </button>
                        <button className="w-full text-left px-4 py-2 hover:bg-gray-800 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M5.5 13a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.3A4.5 4.5 0 1113.5 13H11V9.413l1.293 1.293a1 1 0 001.414-1.414l-3-3a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V13H5.5z" /></svg>
                          Share Email
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs - Details & Comments */}
            <div className="border-b border-gray-700">
              <div className="flex gap-8">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`pb-4 font-bold text-lg transition-all border-b-2 ${
                    activeTab === 'details'
                      ? 'border-violet-600 text-white'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  Details
                </button>
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`pb-4 font-bold text-lg transition-all border-b-2 ${
                    activeTab === 'comments'
                      ? 'border-violet-600 text-white'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  Comments ({comments.length})
                </button>
              </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                {/* Description */}
                <div>
                  <p className={`text-gray-300 leading-relaxed ${!showMore ? 'line-clamp-3' : ''}`}>
                    {videoData.description}
                  </p>
                  {videoData.description?.length > 200 && (
                    <button
                      onClick={() => setShowMore(!showMore)}
                      className="text-violet-400 hover:text-violet-300 font-bold mt-2"
                    >
                      {showMore ? 'Show less' : 'Show more'}
                    </button>
                  )}
                </div>

                {/* Tags */}
                {videoData.tags && (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-400 font-bold">TAGS</p>
                    <div className="flex flex-wrap gap-2">
                      {videoData.tags.split(',').map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-sm text-blue-400 hover:text-blue-300 cursor-pointer bg-gray-800 px-3 py-1 rounded-full transition-all hover:bg-gray-700"
                        >
                          #{tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'comments' && (
              <div className="space-y-6">
                {/* Add Comment */}
                {authStatus ? (
                  <div className="space-y-4 bg-gray-900 rounded-xl p-4 border border-gray-800">
                    <div className="flex gap-4">
                      <img
                        src={authUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=User'}
                        alt="Your avatar"
                        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="flex-1">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Add a thoughtful comment..."
                          className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent resize-none"
                          rows="3"
                        />
                        <div className="flex justify-end gap-2 mt-3">
                          <button
                            onClick={() => setNewComment("")}
                            className="px-4 py-2 text-gray-400 hover:text-white transition-all"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleAddComment}
                            disabled={commentLoading || !newComment.trim()}
                            className="px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg rounded-full font-bold disabled:opacity-50 transition-all"
                          >
                            {commentLoading ? 'Posting...' : 'Comment'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-900 rounded-lg p-6 text-center border border-gray-800">
                    <p className="text-gray-400 mb-3">Sign in to comment</p>
                    <Link to="/login" className="inline-block px-6 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full font-bold hover:shadow-lg transition-all">
                      Sign In
                    </Link>
                  </div>
                )}

                {/* Comments List */}
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {comments.length > 0 ? (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex gap-4 pb-4 border-b border-gray-800">
                        <img
                          src={comment.authorImage}
                          alt={comment.author}
                          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-sm">{comment.author}</p>
                            <p className="text-xs text-gray-500">{getTimeAgo(comment.createdAt)}</p>
                          </div>
                          <p className="text-sm text-gray-300 mt-1">{comment.text}</p>
                          <div className="flex gap-4 mt-2 text-xs text-gray-500">
                            <button className="hover:text-gray-300 transition-all flex items-center gap-1">
                              👍 Like
                            </button>
                            <button className="hover:text-gray-300 transition-all">Reply</button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-400 py-8">No comments yet. Be the first!</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Recommended Videos */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-black mb-4">Next Up</h3>
            <div className="space-y-3 max-h-[1000px] overflow-y-auto pr-2">
              {recommendedVideos.length > 0 ? (
                recommendedVideos.map((video) => (
                  <Link
                    key={video._id}
                    to={`/watch/${video._id}`}
                    className="group flex gap-3 hover:bg-gray-800 p-2 rounded-lg transition-all cursor-pointer"
                  >
                    <div className="relative w-32 h-20 flex-shrink-0 rounded overflow-hidden">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                      <span className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-bold">
                        12:34
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold line-clamp-2 group-hover:text-violet-400 transition-all">
                        {video.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{video.creatorName}</p>
                      <p className="text-xs text-gray-600">
                        {formatNumber(video.views || 0)} views • {getTimeAgo(video.createdAt)}
                      </p>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-center text-gray-500 py-4">Loading recommendations...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Video;