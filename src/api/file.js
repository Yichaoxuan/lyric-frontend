import axios from 'axios';
export const fileApi = {
  upload: (formData) => axios.post('/file/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};
