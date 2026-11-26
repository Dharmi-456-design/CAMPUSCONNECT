import axiosClient from './axiosClient';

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
