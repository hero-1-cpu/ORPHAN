import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
    user: null,
    loading: false,
    error: null,
    accessToken: localStorage.getItem('accessToken') || null,
    refreshToken: localStorage.getItem('refreshToken') || null,
    status: !!localStorage.getItem('accessToken'), // Set to true if token exists
};

export const register = createAsyncThunk('/api/v1/account/signup', async (userData, { rejectWithValue }) => {
    try {
        const response = await axios.post('/api/v1/account/signup', userData);
        const { user, accessToken, refreshToken } = response.data.data;
        
        // Store tokens in localStorage
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('token', accessToken); // For compatibility with existing code
        
        return { user, accessToken, refreshToken };
    } catch (error) {
        return rejectWithValue(error.response.data.message);
    }
});

export const login = createAsyncThunk('/api/v1/account/login', async (userData, { rejectWithValue }) => {
    try {
        const response = await axios.post('/api/v1/account/login', userData);
        const { user, accessToken, refreshToken } = response.data.data;
        
        // Store tokens in localStorage
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('token', accessToken); // For compatibility with existing code
        
        // Set default authorization header
        axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        
        return { user, accessToken, refreshToken };
    } catch (error) {
        return rejectWithValue(error.response.data.message);
    }
});

export const logout = createAsyncThunk('/api/v1/account/logout', async (_, { rejectWithValue }) => {
    try {
        const token = localStorage.getItem('accessToken');
        
        // Call logout endpoint with token
        await axios.post('/api/v1/account/logout', {}, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        
        // Clear tokens from localStorage
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('token');
        
        // Clear default authorization header
        delete axios.defaults.headers.common['Authorization'];
        
        return true;
    } catch (error) {
        // Clear tokens even if logout fails
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        
        return rejectWithValue(error.response?.data?.message || 'Logout failed');
    }
});

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        // Action to set auth state from localStorage on app load
        setAuthFromStorage: (state) => {
            const accessToken = localStorage.getItem('accessToken');
            const refreshToken = localStorage.getItem('refreshToken');
            
            if (accessToken) {
                state.accessToken = accessToken;
                state.refreshToken = refreshToken;
                state.status = true;
                
                // Set default authorization header
                axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            }
        },
        // Clear auth state
        clearAuth: (state) => {
            state.user = null;
            state.accessToken = null;
            state.refreshToken = null;
            state.status = false;
            state.error = null;
            
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('token');
            delete axios.defaults.headers.common['Authorization'];
        },
    },
    extraReducers: (builder) => {
        builder
            // Register
            .addCase(register.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(register.fulfilled, (state, action) => {
                state.loading = false;
                state.status = true;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
                state.refreshToken = action.payload.refreshToken;
                state.error = null;
                
                // Set default axios header
                axios.defaults.headers.common['Authorization'] = `Bearer ${action.payload.accessToken}`;
            })
            .addCase(register.rejected, (state, action) => {
                state.loading = false;
                state.status = false;
                state.error = action.payload;
            })
            
            // Login
            .addCase(login.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(login.fulfilled, (state, action) => {
                state.loading = false;
                state.status = true;
                state.user = action.payload.user;
                state.accessToken = action.payload.accessToken;
                state.refreshToken = action.payload.refreshToken;
                state.error = null;
                
                // Set default axios header
                axios.defaults.headers.common['Authorization'] = `Bearer ${action.payload.accessToken}`;
            })
            .addCase(login.rejected, (state, action) => {
                state.loading = false;
                state.status = false;
                state.error = action.payload;
            })
            
            // Logout
            .addCase(logout.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(logout.fulfilled, (state) => {
                state.loading = false;
                state.status = false;
                state.user = null;
                state.accessToken = null;
                state.refreshToken = null;
                state.error = null;
            })
            .addCase(logout.rejected, (state, action) => {
                state.loading = false;
                state.status = false;
                state.user = null;
                state.accessToken = null;
                state.refreshToken = null;
                state.error = action.payload;
            });
    },
});

export const { setAuthFromStorage, clearAuth } = authSlice.actions;
export default authSlice.reducer;
