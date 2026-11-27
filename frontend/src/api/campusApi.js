import axiosClient from './axiosClient';

export const loginApi = async (credentialsOrEmail, maybePassword) => {
  const payload =
    typeof credentialsOrEmail === 'object'
      ? credentialsOrEmail
      : { email: credentialsOrEmail, password: maybePassword };

  const response = await axiosClient.post('/auth/login', payload);
  return response.data;
};

export const registerApi = async (userData) => {
  const response = await axiosClient.post('/auth/register', userData);
  return response.data;
};

export const googleLoginApi = async ({ credential, idToken, userInfo }) => {
  const response = await axiosClient.post('/auth/google', { credential, idToken, userInfo });
  return response.data;
};

export const getMeApi = async () => {
  const response = await axiosClient.get('/auth/me');
  return response.data;
};

export const updateProfileApi = async (data) => {
  const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
  const config = isFormData
    ? { headers: { 'Content-Type': 'multipart/form-data' } }
    : {};
  const response = await axiosClient.put('/users/profile', data, config);
  return response.data;
};

export const changePasswordApi = async (currentPassword, newPassword) => {
  const response = await axiosClient.put('/users/change-password', {
    currentPassword,
    newPassword,
  });
  return response.data;
};

export const getAdminAnalyticsApi = async () => {
  const response = await axiosClient.get('/admin/analytics');
  return response.data;
};

export const getAdminReportsApi = async (params = {}) => {
  const response = await axiosClient.get('/admin/reports', { params });
  return response.data;
};

export const updateReportStatusApi = async (reportId, status) => {
  const response = await axiosClient.patch(`/admin/reports/${reportId}`, { status });
  return response.data;
};

export const getPostsApi = async (params = {}) => {
  const response = await axiosClient.get('/community/posts', { params });
  return response.data;
};

export const getPostByIdApi = async (id) => {
  const response = await axiosClient.get(`/community/posts/${id}`);
  return response.data;
};

export const createPostApi = async (data) => {
  const response = await axiosClient.post('/community/posts', data);
  return response.data;
};

export const updatePostApi = async (id, data) => {
  const response = await axiosClient.put(`/community/posts/${id}`, data);
  return response.data;
};

export const deletePostApi = async (id) => {
  const response = await axiosClient.delete(`/community/posts/${id}`);
  return response.data;
};

export const addCommentApi = async (postId, data) => {
  const response = await axiosClient.post(`/community/posts/${postId}/comments`, data);
  return response.data;
};

export const getCommentsApi = async (postId) => {
  const response = await axiosClient.get(`/community/posts/${postId}/comments`);
  return response.data;
};

export const getEventsApi = async (params = {}) => {
  const response = await axiosClient.get('/events', { params });
  return response.data;
};

export const getEventByIdApi = async (id) => {
  const response = await axiosClient.get(`/events/${id}`);
  return response.data;
};

export const createEventApi = async (data) => {
  const response = await axiosClient.post('/events', data);
  return response.data;
};

export const updateEventApi = async (id, data) => {
  const response = await axiosClient.put(`/events/${id}`, data);
  return response.data;
};

export const deleteEventApi = async (id) => {
  const response = await axiosClient.delete(`/events/${id}`);
  return response.data;
};

export const registerForEventApi = async (id) => {
  const response = await axiosClient.post(`/events/${id}/register`);
  return response.data;
};

export const cancelEventRegistrationApi = async (id) => {
  const response = await axiosClient.delete(`/events/${id}/register`);
  return response.data;
};

export const getMyRegistrationsApi = async () => {
  const response = await axiosClient.get('/events/my-registrations');
  return response.data;
};

export const getEventsAndNoticesApi = getEventsApi;
export const createEventNoticeApi = createEventApi;

export const getLostFoundItemsApi = async (params = {}) => {
  const response = await axiosClient.get('/lost-found', { params });
  return response.data;
};

export const getLostFoundItemByIdApi = async (id) => {
  const response = await axiosClient.get(`/lost-found/${id}`);
  return response.data;
};

export const createLostFoundItemApi = async (data) => {
  const response = await axiosClient.post('/lost-found', data);
  return response.data;
};

export const updateLostFoundItemApi = async (id, data) => {
  const response = await axiosClient.put(`/lost-found/${id}`, data);
  return response.data;
};

export const deleteLostFoundItemApi = async (id) => {
  const response = await axiosClient.delete(`/lost-found/${id}`);
  return response.data;
};

export const getNotesApi = async (params = {}) => {
  const response = await axiosClient.get('/notes', { params });
  return response.data;
};

export const getNoteByIdApi = async (id) => {
  const response = await axiosClient.get(`/notes/${id}`);
  return response.data;
};

export const createNoteApi = async (data) => {
  const response = await axiosClient.post('/notes', data);
  return response.data;
};

export const updateNoteApi = async (id, data) => {
  const response = await axiosClient.put(`/notes/${id}`, data);
  return response.data;
};

export const deleteNoteApi = async (id) => {
  const response = await axiosClient.delete(`/notes/${id}`);
  return response.data;
};

export const uploadNoteApi = async (data) => {
  const response = await axiosClient.post('/notes/quick-upload', data);
  return response.data;
};

export const toggleBookmarkApi = async (id) => {
  const response = await axiosClient.post(`/notes/${id}/bookmark`);
  return response.data;
};

export const rateNoteApi = async (id, score) => {
  const response = await axiosClient.post(`/notes/${id}/rate`, { score });
  return response.data;
};

export const getNoticesApi = async (params = {}) => {
  const response = await axiosClient.get('/notices', { params });
  return response.data;
};

export const getNoticeByIdApi = async (id) => {
  const response = await axiosClient.get(`/notices/${id}`);
  return response.data;
};

export const createNoticeApi = async (data) => {
  const response = await axiosClient.post('/notices', data);
  return response.data;
};

export const updateNoticeApi = async (id, data) => {
  const response = await axiosClient.put(`/notices/${id}`, data);
  return response.data;
};

export const deleteNoticeApi = async (id) => {
  const response = await axiosClient.delete(`/notices/${id}`);
  return response.data;
};

export const getSubjectsApi = async (params = {}) => {
  const response = await axiosClient.get('/subjects', { params });
  return response.data;
};

export const getSubjectByIdApi = async (id) => {
  const response = await axiosClient.get(`/subjects/${id}`);
  return response.data;
};

export const createSubjectApi = async (data) => {
  const response = await axiosClient.post('/subjects', data);
  return response.data;
};

export const updateSubjectApi = async (id, data) => {
  const response = await axiosClient.put(`/subjects/${id}`, data);
  return response.data;
};

export const deleteSubjectApi = async (id) => {
  const response = await axiosClient.delete(`/subjects/${id}`);
  return response.data;
};

export const getTeamPostsApi = async (params = {}) => {
  const response = await axiosClient.get('/team-posts', { params });
  return response.data;
};

export const getTeamPostByIdApi = async (id) => {
  const response = await axiosClient.get(`/team-posts/${id}`);
  return response.data;
};

export const createTeamPostApi = async (postData) => {
  const response = await axiosClient.post('/team-posts', postData);
  return response.data;
};

export const createTeamRequestApi = async (postId, message) => {
  const response = await axiosClient.post(`/team-posts/${postId}/requests`, { message });
  return response.data;
};

export const respondToTeamRequestApi = async (requestId, status) => {
  const response = await axiosClient.patch(`/team-posts/requests/${requestId}`, { status });
  return response.data;
};
