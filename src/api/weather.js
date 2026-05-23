import axios from 'axios';
export const weatherApi = {
  queryByDiaryId: (diaryId) => axios.get(`/weather/queryByDiaryId?diaryId=${diaryId}`)
};
