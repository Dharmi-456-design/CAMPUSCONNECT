import axiosClient from './axiosClient';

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
