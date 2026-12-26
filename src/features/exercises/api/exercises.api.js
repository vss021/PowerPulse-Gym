import { apiGet } from '../../../services/apiClient';

export const listExercises = (filters, signal) => apiGet('/exercises', { params: filters, signal });
export const getExercise = (id, signal) => apiGet(`/exercises/${encodeURIComponent(id)}`, { signal });
export const listVideos = (exercise, signal) => apiGet('/videos', { params: { exercise }, signal });
