import axios from 'axios';
export const diaryApi = {
  queryNonDraftDiaries: () => axios.get('/diary/queryNonDraftDiaries'),
  queryDrafts: () => axios.get('/diary/queryDrafts'),
  queryTrashedDiaries: () => axios.get('/diary/queryTrashedDiaries'),
  createDraft: (contentType, contentFormat) => axios.post('/diary/createDraft', null, {
    params: { contentType, contentFormat }
  }),
  updateDraft: (diaryData) => axios.post('/diary/updateDraft', diaryData),
  updateDiaryFromDraft: (diaryData) => axios.post('/diary/updateDiaryFromDraft', diaryData),
  moveToTrash: (diaryId) => axios.post('/diary/moveToTrash', null, {
    params: { diaryId }
  }),
  restoreFromTrash: (diaryId) => axios.post('/diary/restoreFromTrash', null, {
    params: { diaryId }
  }),
  deleteFromDraftTrash: (diaryId) => axios.delete('/diary/deleteFromDraftTrash', {
    params: { diaryId }
  }),
  batchDeleteDrafts: (diaryIds) => axios.post('/diary/batchDeleteDrafts', diaryIds),
  batchDeleteTrashedDiaries: (diaryIds) => axios.post('/diary/batchDeleteTrashedDiaries', diaryIds),
  getEarliestDiaryDate: () => axios.get('/diary/getEarliestDiaryDate'),
  queryDiariesByMonth: (year, month) => axios.get('/diary/queryDiariesByMonth', {
    params: { year, month }
  }),
  queryDiariesByDate: (date) => axios.get('/diary/queryDiariesByDate', {
    params: { date }
  }),
  queryDiariesByTagId: (tagId) => axios.get(`/diary/queryDiariesByTagId?tagId=${tagId}`),
  queryDiariesByEmotionId: (emotionId) => axios.get(`/diary/queryDiariesByEmotionId?emotionId=${emotionId}`),
  queryDiariesByPersonId: (personId) => axios.get(`/diary/queryDiariesByPersonId?personId=${personId}`),
  queryDiariesByLocationId: (locationId) => axios.get(`/diary/queryDiariesByLocationId?locationId=${locationId}`),
  queryDiariesByEventId: (eventId) => axios.get(`/diary/queryDiariesByEventId?eventId=${eventId}`),
  batchImportMarkdown: (files) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    return axios.post('/diary/batchImportMarkdown', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  search: (keyword) => axios.get('/diary/search', {
    params: { keyword }
  }),
  searchByBaseTag: (keyword) => axios.get('/diary/searchByBaseTag', {
    params: { keyword }
  }),
  searchByPerson: (keyword) => axios.get('/diary/searchByPerson', {
    params: { keyword }
  }),
  searchByLocation: (keyword) => axios.get('/diary/searchByLocation', {
    params: { keyword }
  }),
  searchByEvent: (keyword) => axios.get('/diary/searchByEvent', {
    params: { keyword }
  }),
  getUnanalyzedCount: () => axios.get('/diary/getUnanalyzedCount')
};
