import axiosClient from './axiosClient';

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
