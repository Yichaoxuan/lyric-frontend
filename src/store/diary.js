import { defineStore } from 'pinia';

/**
 * 日记状态管理
 * 管理视图模式、日期等状态
 */
export const useDiaryStore = defineStore('diary', {
  state: () => ({
    // 当前视图模式，默认为 'timeline'
    viewMode: 'timeline',
    // 今天日期字符串，格式为 YYYY-MM-DD
    today: new Date().toISOString().split('T')[0],
    // 当前年份，静态为 2026
    currentYear: 2026
  }),

  actions: {
    /**
     * 切换视图模式
     * 切换 between 'timeline' 和 'calendar'
     */
    toggleViewMode() {
      this.viewMode = this.viewMode === 'timeline' ? 'calendar' : 'timeline';
      console.log('View mode toggled to:', this.viewMode);
    },

    /**
     * 设置当前年份
     * @param {number} year - 年份
     */
    setCurrentYear(year) {
      this.currentYear = year;
    }
  }
});
