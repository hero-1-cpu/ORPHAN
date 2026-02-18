import { useState, useEffect } from "react";
import React from 'react'
import { Link, Outlet } from "react-router-dom";
import { useSelector } from 'react-redux';
import axios from "axios";

function YourChannel() {
  const data = useSelector((state) => state.auth.user);
  const [userdata, setUserData] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (data?._id) {
      const fetchUser = async () => {
        try {
          setLoading(true);
          const response = await axios.get(`/api/v1/account/userData/${data._id}`);
          setUserData(response.data.data);
        } catch (error) {
          console.error('Error fetching user data:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchUser();
    }
  }, [data]);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long' };
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <svg
            className="w-12 h-12 text-violet-600 animate-spin mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-gray-600 font-semibold">Loading your studio...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white">
      {/* Channel Header - Premium Banner */}
      <div className="relative h-72 bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full filter blur-3xl"></div>
        </div>

        <div className="relative h-full flex items-end px-8 pb-12">
          <div className="flex items-end gap-8 text-white w-full">
            {/* Channel Avatar */}
            <div className="relative">
              {userdata ? (
                <>
                  <img
                    className="w-40 h-40 rounded-full border-4 border-white shadow-xl object-cover"
                    src={userdata.avatar}
                    alt={userdata.name}
                  />
                  <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-3 border-white"></div>
                </>
              ) : (
                <div className="w-40 h-40 rounded-full border-4 border-white bg-gray-400 animate-pulse"></div>
              )}
            </div>

            {/* Channel Info */}
            {userdata && (
              <div className="flex-1 pb-2">
                <h1 className="text-5xl font-black">{userdata.name?.toUpperCase() || "YOUR CHANNEL"}</h1>
                <p className="text-violet-100 mt-2 text-lg">@{userdata.username || userdata.name?.toLowerCase().replace(/\s+/g, '')}</p>
                <div className="flex items-center gap-4 mt-4">
                  <span className="text-violet-100 font-semibold">
                    📅 Joined in {formatDate(userdata.createdAt)}
                  </span>
                </div>
              </div>
            )}

            {/* Customize Button */}
            <Link to="/customize_channel" className="ml-auto">
              <button className="px-6 py-3 bg-white text-violet-600 rounded-lg font-bold hover:shadow-lg transition-all hover:bg-violet-50">
                ✏️ Customize Channel
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-8 py-12">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
            <p className="text-blue-600 text-sm font-semibold">Total Views</p>
            <p className="text-2xl font-black text-blue-900 mt-1">0</p>
          </div>
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
            <p className="text-purple-600 text-sm font-semibold">Total Videos</p>
            <p className="text-2xl font-black text-purple-900 mt-1">0</p>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg p-4 border border-pink-200">
            <p className="text-pink-600 text-sm font-semibold">Subscribers</p>
            <p className="text-2xl font-black text-pink-900 mt-1">0</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
            <p className="text-green-600 text-sm font-semibold">Earnings</p>
            <p className="text-2xl font-black text-green-900 mt-1">$0.00</p>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-2 px-6 py-4 font-bold border-b-2 transition-all ${
                activeTab === 'all'
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 18 18">
                <path d="M6.143 0H1.857A1.857 1.857 0 0 0 0 1.857v4.286C0 7.169.831 8 1.857 8h4.286A1.857 1.857 0 0 0 8 6.143V1.857A1.857 1.857 0 0 0 6.143 0Zm10 0h-4.286A1.857 1.857 0 0 0 10 1.857v4.286C10 7.169 10.831 8 11.857 8h4.286A1.857 1.857 0 0 0 18 6.143V1.857A1.857 1.857 0 0 0 16.143 0Zm-10 10H1.857A1.857 1.857 0 0 0 0 11.857v4.286C0 17.169.831 18 1.857 18h4.286A1.857 1.857 0 0 0 8 16.143v-4.286A1.857 1.857 0 0 0 6.143 10Zm10 0h-4.286A1.857 1.857 0 0 0 10 11.857v4.286c0 1.026.831 1.857 1.857 1.857h4.286A1.857 1.857 0 0 0 18 16.143v-4.286A1.857 1.857 0 0 0 16.143 10Z" />
              </svg>
              All Videos
            </button>

            <button
              onClick={() => setActiveTab('upload')}
              className={`flex items-center gap-2 px-6 py-4 font-bold border-b-2 transition-all ${
                activeTab === 'upload'
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M5 11.424V1a1 1 0 1 0-2 0v10.424a3.228 3.228 0 0 0 0 6.152V19a1 1 0 1 0 2 0v-1.424a3.228 3.228 0 0 0 0-6.152ZM19.25 14.5A3.243 3.243 0 0 0 17 11.424V1a1 1 0 0 0-2 0v10.424a3.227 3.227 0 0 0 0 6.152V19a1 1 0 1 0 2 0v-1.424a3.243 3.243 0 0 0 2.25-3.076Zm-6-9A3.243 3.243 0 0 0 11 2.424V1a1 1 0 0 0-2 0v1.424a3.228 3.228 0 0 0 0 6.152V19a1 1 0 1 0 2 0V8.576A3.243 3.243 0 0 0 13.25 5.5Z" />
              </svg>
              Upload Video
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'all' && (
          <div>
            <Outlet />
          </div>
        )}

        {activeTab === 'upload' && (
          <div>
            <Outlet />
          </div>
        )}
      </div>
    </div>
  );
}

export default YourChannel;