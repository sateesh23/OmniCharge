import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import notificationService from '../../services/notificationService';
import { getApiError } from '../../services/api';

const makeThunk = (type, call) => createAsyncThunk(type, async (payload, { rejectWithValue }) => {
  try {
    return await call(payload);
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const listFrom = (payload) => payload?.content || (Array.isArray(payload) ? payload : []);

export const fetchUserNotifications = makeThunk('notification/fetchUserNotifications', notificationService.byUser);
export const fetchUnreadNotifications = makeThunk('notification/fetchUnreadNotifications', notificationService.unreadByUser);
export const fetchUnreadCount = makeThunk('notification/fetchUnreadCount', notificationService.unreadCount);
export const markNotificationRead = makeThunk('notification/markNotificationRead', notificationService.markRead);
export const clearAllNotifications = makeThunk('notification/clearAllNotifications', notificationService.clearUser);

const notificationSlice = createSlice({
  name: 'notification',
  initialState: {
    items: [],
    unreadCount: 0,
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserNotifications.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchUserNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = listFrom(action.payload);
      })
      .addCase(fetchUserNotifications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = Number(action.payload?.count ?? action.payload ?? 0);
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const updated = action.payload;
        state.items = state.items.map((item) => (item.id === updated?.id ? updated : item));
      })
      .addCase(clearAllNotifications.fulfilled, (state) => {
        state.items = [];
        state.unreadCount = 0;
      });
  },
});

export default notificationSlice.reducer;
