import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from '../store/store.js';
import App from '../App';
import { 
  Home, 
  YourChannel, 
  History, 
  Playlist, 
  Like, 
  CustomizeChannel, 
  Signup, 
  Login, 
  Settings, 
  Shorts, 
  Video, 
  UploadVideo, 
  AllVideo, 
  AuthLayout,
  Main,
  Analytics // Add this import
} from '../components';

function Routing() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<App />}>
            {/* Main/Home */}
            <Route index element={<Main />} />
            
            <Route path='home' element={
              <AuthLayout>
                <Home />
              </AuthLayout>
            } />

            {/* Analytics Route */}
            <Route path='analytics' element={
              <AuthLayout>
                <Analytics />
              </AuthLayout>
            } />

            {/* Trending Route */}
            <Route path='trending' element={
              <AuthLayout>
                <Home />
              </AuthLayout>
            } />

            {/* Your Channel Routes */}
            <Route path='your_channel/*' element={
              <AuthLayout>
                <YourChannel />
              </AuthLayout>
            }>
              <Route index element={
                <AuthLayout>
                  <AllVideo />
                </AuthLayout>
              } />
              <Route path='upload_video' element={
                <AuthLayout>
                  <UploadVideo />
                </AuthLayout>
              } />
            </Route>

            {/* History */}
            <Route path='history' element={
              <AuthLayout>
                <History />
              </AuthLayout>
            } />

            {/* Playlist */}
            <Route path='playlist' element={
              <AuthLayout>
                <Playlist />
              </AuthLayout>
            } />

            {/* Like/Liked Videos */}
            <Route path='like' element={
              <AuthLayout>
                <Like />
              </AuthLayout>
            } />

            {/* Subscriptions */}
            <Route path='subscriptions' element={
              <AuthLayout>
                <Home />
              </AuthLayout>
            } />

            {/* Shorts */}
            <Route path='shorts' element={
              <AuthLayout>
                <Shorts />
              </AuthLayout>
            } />

            {/* Watch Video */}
            <Route path='watch/:id' element={
              <AuthLayout>
                <Video />
              </AuthLayout>
            } />

            {/* Customize Channel */}
            <Route path='customize_channel' element={
              <AuthLayout>
                <CustomizeChannel />
              </AuthLayout>
            } />

            {/* Monetization */}
            <Route path='monetization' element={
              <AuthLayout>
                <Home />
              </AuthLayout>
            } />

            {/* Settings */}
            <Route path='settings' element={
              <AuthLayout>
                <Settings />
              </AuthLayout>
            } />
          </Route>

          {/* Auth Routes (Outside App layout) */}
          <Route path='/login' element={<Login />} />
          <Route path='/signup' element={<Signup />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default Routing;