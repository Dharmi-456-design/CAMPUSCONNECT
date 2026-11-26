import axiosClient from './axiosClient';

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
