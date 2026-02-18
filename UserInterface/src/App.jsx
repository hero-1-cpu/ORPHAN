import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setAuthFromStorage } from './store/slice/authSlice'; // Import the action
import { Navbar, Sidebar } from "./components"
import { Outlet } from 'react-router-dom';
import { useState } from "react";

function App() {
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(true);

  // Load auth from localStorage on app mount
  useEffect(() => {
    dispatch(setAuthFromStorage());
  }, [dispatch]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsOpen(false);
      } else {
        setIsOpen(true);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleCloseSidebar = () => {
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };
   
  return (
    <>
      <Navbar 
        openChange={() => setIsOpen(prev => !prev)}
      />
      
      <div className="flex pt-8 overflow-hidden bg-gray-50 min-h-screen">
        <Sidebar
          hidden={isOpen}
          onClose={handleCloseSidebar}
        />
        
        <div 
          id="main-content" 
          className={`relative w-full h-full overflow-y-auto bg-gray-50`}
        >
          <main>
            <Outlet />
          </main>
        </div>
      </div>
    </>
  )
}

export default App;