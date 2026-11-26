import axiosClient from './axiosClient';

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
