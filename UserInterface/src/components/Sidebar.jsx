import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

function Sidebar({ hidden, onClose }) {
  const authStatus = useSelector((state) => state.auth.status);

  // Main navigation items
  const mainNavItems = [
    {
      name: "Home",
      path: "/home",
      icon: '🏠',
      active: true
    },
    {
      name: "Shorts",
      path: "/shorts",
      icon: '⚡',
      active: authStatus
    },
  ];

  // Creator section items (only show when logged in)
  const creatorItems = [
    {
      name: "Dashboard",
      path: "/your_channel",
      icon: '📊',
      highlight: true,
      desc: "Your studio"
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: '📈',
      highlight: true,
      desc: "Performance"
    },
    {
      name: "Monetization",
      path: "/monetization",
      icon: '💰',
      highlight: true,
      desc: "Earnings"
    },
  ];

  // Explore section items
  const exploreItems = [
    {
      name: "Trending",
      path: "/trending",
      icon: '🔥',
    },
    {
      name: "Music",
      path: "/music",
      icon: '🎵',
    },
    {
      name: "Gaming",
      path: "/gaming",
      icon: '🎮',
    },
    {
      name: "Movies",
      path: "/movies",
      icon: '🎬',
    },
  ];

  // Library items (only when logged in)
  const libraryItems = [
    {
      name: "Subscriptions",
      path: "/subscriptions",
      icon: '📺',
    },
    {
      name: "History",
      path: "/history",
      icon: '⏱️',
    },
    {
      name: "Playlists",
      path: "/playlist",
      icon: '📝',
    },
    {
      name: "Liked Videos",
      path: "/like",
      icon: '❤️',
    },
  ];

  // Auth items (only when NOT logged in)
  const authItems = [
    {
      name: "Sign Up",
      path: "/signup",
      icon: '✍️',
      active: !authStatus
    },
    {
      name: "Login",
      path: "/login",
      icon: '🔐',
      active: !authStatus
    },
  ];

  const SidebarLink = ({ item, highlight = false }) => (
    <Link
      to={item.path}
      onClick={onClose}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all group ${
        highlight
          ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50'
          : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      <span className="text-xl">{item.icon}</span>
      <div className="flex-1">
        <div>{item.name}</div>
        {item.desc && <div className={`text-xs ${highlight ? 'text-violet-100' : 'text-gray-500'}`}>{item.desc}</div>}
      </div>
    </Link>
  );

  const SectionHeader = ({ title }) => (
    <p className="px-4 py-3 text-xs font-black text-gray-500 uppercase tracking-widest">
      {title}
    </p>
  );

  return (
    <>
      {/* Overlay for mobile */}
      {hidden && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}
{/* Sidebar */}
<aside
  id="sidebar"
  className={`fixed top-0 left-0 z-50 flex flex-col w-64 h-screen pt-20 bg-white border-r border-gray-200 transition-transform duration-300 lg:z-20 lg:static lg:translate-x-0 ${
    hidden ? 'translate-x-0' : '-translate-x-full'
  }`}
  aria-label="Sidebar"
>
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Main Navigation */}
          <nav className="px-3 py-4 space-y-1">
            {mainNavItems.map((item, idx) =>
              item.active ? (
                <SidebarLink key={idx} item={item} />
              ) : null
            )}
          </nav>

          {/* Creator Section - Only show when authenticated */}
          {authStatus && (
            <>
              <SectionHeader title="Your Studio" />
              <nav className="px-3 py-2 space-y-2">
                {creatorItems.map((item, idx) => (
                  <SidebarLink key={idx} item={item} highlight={true} />
                ))}
              </nav>

              {/* Library Section */}
              <SectionHeader title="Library" />
              <nav className="px-3 py-2 space-y-1">
                {libraryItems.map((item, idx) => (
                  <SidebarLink key={idx} item={item} />
                ))}
              </nav>
            </>
          )}

          {/* Explore Section */}
          <SectionHeader title="Explore" />
          <nav className="px-3 py-2 space-y-1">
            {exploreItems.map((item, idx) => (
              <SidebarLink key={idx} item={item} />
            ))}
          </nav>

          {/* Settings */}
          <div className="border-t border-gray-200 mt-4 pt-4 px-3 pb-4">
            <Link
              to="/settings"
              onClick={onClose}
              className="flex items-center gap-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100 font-medium transition-all"
            >
              <span className="text-xl">⚙️</span>
              <span>Settings</span>
            </Link>
          </div>

          {/* Auth Section - Show when NOT authenticated */}
          {!authStatus && (
            <div className="border-t border-gray-200 mt-4 pt-4 px-3 pb-4 space-y-2">
              {authItems.map((item, idx) =>
                item.active ? (
                  <SidebarLink key={idx} item={item} />
                ) : null
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;