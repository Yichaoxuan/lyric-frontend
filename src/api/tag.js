import axios from 'axios';
export const tagApi = {
  queryByType: (tagType) => axios.get(`/tag/base/queryByType?tagType=${tagType}`),
  queryByDiaryId: (diaryId) => axios.get(`/tag/base/queryByDiaryId?diaryId=${diaryId}`),
  queryAllPersons: () => axios.get('/tag/person/queryAll'),
  queryAllLocations: () => axios.get('/tag/location/queryAll'),
  queryLocationsByDiaryId: (diaryId) => axios.get(`/tag/location/queryByDiaryId?diaryId=${diaryId}`),
  queryAllEvents: () => axios.get('/tag/event/queryAll')
};
