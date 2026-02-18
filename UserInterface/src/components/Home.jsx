import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

function Home() {
  const [videos, setVideos] = useState([]);
  const [loader, setLoader] = useState(false);
  const [filter, setFilter] = useState('all');

  // Get token from Redux
  const authToken = useSelector((state) => state.auth.accessToken);
  const authStatus = useSelector((state) => state.auth.status);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoader(true);
      try {
        // Use Redux token first, then fallback to localStorage
        const token = authToken || localStorage.getItem('accessToken') || localStorage.getItem('token');
        
        console.log('🎬 Home - Fetching videos');
        console.log('📍 Token available:', !!token);
        console.log('📍 Auth status:', authStatus);

        if (!token) {
          console.warn('⚠️ No token found, cannot fetch videos');
          setVideos([]);
          setLoader(false);
          return;
        }

        // Use relative URL (don't hardcode localhost:5000)
        const response = await axios.get('/api/v1/videos/allVideo', {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        console.log('✅ Videos fetched:', response.data.data?.length);
        setVideos(response.data.data || []);
      } catch (error) {
        console.error('❌ Error fetching videos:', error.message);
        
        // Show more details about the error
        if (error.response?.status === 401) {
          console.error('🔑 Authentication failed - token might be invalid or expired');
        } else if (error.response?.status === 404) {
          console.error('📍 Endpoint not found - check backend route');
        } else if (error.response?.status === 500) {
          console.error('🖥️ Server error - check backend logs');
        }
        
        setVideos([]);
      }
      setLoader(false);
    };

    // Only fetch if authenticated
    if (authStatus) {
      fetchVideos();
    }
  }, [authStatus, authToken]);

  // Helper function to format numbers
  const formatViews = (views) => {
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M';
    if (views >= 1000) return (views / 1000).toFixed(1) + 'K';
    return views;
  };

  // Helper function to format date
  const formatDate = (date) => {
    const now = new Date();
    const uploadDate = new Date(date);
    const diffTime = Math.abs(now - uploadDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  };

  if (loader) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="text-center">
          <div className="inline-block">
            <svg
              aria-hidden="true"
              className="w-12 h-12 text-violet-600 animate-spin fill-indigo-600"
              viewBox="0 0 100 101"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z"
                fill="currentColor"
              />
              <path
                d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z"
                fill="currentFill"
              />
            </svg>
          </div>
          <p className="mt-4 text-gray-600 font-semibold">Loading amazing content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white">
      {/* Hero Banner */}
      <div className="relative h-56 bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full filter blur-3xl"></div>
        </div>

        <div className="relative h-full flex items-center justify-center text-center text-white px-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-black mb-3">
              Discover Creative Content
            </h1>
            <p className="text-lg text-violet-100">
              Explore videos from talented creators worldwide
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {videos && videos.length > 0 ? (
          <>
            {/* Videos Section */}
            <div>
              <h2 className="text-3xl font-black text-gray-900 mb-8">Recommended For You</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {videos.map((video) => (
                  <Link
                    key={video._id}
                    to={`/watch/${video._id}`}
                    className="group cursor-pointer"
                  >
                    {/* Video Card */}
                    <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                      {/* Thumbnail Container */}
                      <div className="relative w-full h-48 bg-gray-300 overflow-hidden">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />

                        {/* Duration Badge */}
                        {video.duration && (
                          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded font-semibold">
                            {video.duration} min
                          </span>
                        )}

                        {/* Hover Overlay with Play Button */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all">
                            <svg
                              className="w-6 h-6 text-white ml-1"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                            </svg>
                          </div>
                        </div>
                      </div>

                      {/* Video Info */}
                      <div className="p-4">
                        {/* Title */}
                        <h3 className="font-bold text-gray-900 line-clamp-2 mb-3 group-hover:text-violet-600 transition-colors text-sm">
                          {video.title}
                        </h3>

                        {/* Creator Info */}
                        <div className="flex items-center gap-2 mb-3">
                          {video.creatorImage ? (
                            <img
                              src={video.creatorImage}
                              alt={video.creatorName}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-violet-400 to-indigo-400 flex items-center justify-center text-white text-xs font-bold">
                              {video.creatorName?.charAt(0) || 'C'}
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-700 truncate">
                              {video.creatorName || 'Unknown Creator'}
                            </p>
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <span>{formatViews(video.views || 0)} views</span>
                          <span>•</span>
                          <span>{formatDate(video.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Videos Yet</h3>
            <p className="text-gray-600 mb-6">
              Be the first to share your creative content!
            </p>
            <Link
              to="/your_channel/upload_video"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg font-bold hover:shadow-lg transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Upload Your First Video
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;