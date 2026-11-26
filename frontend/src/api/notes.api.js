import axiosClient from './axiosClient';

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
