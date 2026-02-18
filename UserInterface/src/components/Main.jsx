import React from 'react'

function Main() {
  return (
    <div className="lg:mt-8 bg-white grid grid-cols-1 px-8 pt-6 xl:grid-cols-3 xl:gap-4">
      <div className="mb-4 col-span-full xl:mb-2">
        {/* Login Alert Message */}
        <div className="flex items-center p-4 mb-4 text-sm text-blue-800 rounded-lg bg-blue-50 border border-blue-200" role="alert">
          <svg className="flex-shrink-0 inline w-5 h-5 me-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/>
          </svg>
          <span className="sr-only">Info</span>
          <div>
            <span className="font-bold">Welcome to ORPHAN!</span>
            <p className="mt-1">Log in to your account and start sharing your creative content with the world.</p>
          </div>
        </div>

        {/* Content Grid - You'll add your video cards here */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {/* Video Card Template */}
          <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer group">
            <div className="relative w-full h-48 bg-gray-300 overflow-hidden">
              <img 
                src="https://via.placeholder.com/400x225" 
                alt="Video thumbnail" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">12:34</span>
            </div>
            
            <div className="p-4">
              <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-violet-600">Video Title Here</h3>
              <p className="text-sm text-gray-600 mt-2">Creator Name</p>
              <p className="text-xs text-gray-500 mt-1">1.2M views • 2 days ago</p>
            </div>
          </div>

          {/* Repeat above card as needed */}
        </div>
      </div>
    </div>
  )
}

export default Main