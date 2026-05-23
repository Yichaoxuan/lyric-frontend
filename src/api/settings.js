import axios from 'axios';
export const settingsApi = {
  getUserSettings: () => axios.get('/settings/getUserSettings'),
  updateUserSettings: (settings) => axios.put('/settings/updateUserSettings', settings)
};
