// 线性图标路径（viewBox 0 0 24 24）
const ICONS = {
  home: '<path d="M3 9.6 12 3l9 6.6V20a1 1 0 0 1-1 1h-4.2v-5.4H8.2V21H4a1 1 0 0 1-1-1z"/>',
  record: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
  calendar: '<rect x="3.8" y="5" width="16.4" height="15" rx="2.2"/><path d="M3.8 9.2h16.4M8.2 3v4M15.8 3v4"/>',
  tools: '<rect x="3.8" y="3.8" width="6.6" height="6.6" rx="1.6"/><rect x="13.6" y="3.8" width="6.6" height="6.6" rx="1.6"/><rect x="3.8" y="13.6" width="6.6" height="6.6" rx="1.6"/><rect x="13.6" y="13.6" width="6.6" height="6.6" rx="1.6"/>',
  profile: '<circle cx="12" cy="8" r="3.3"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>'
}

// 生成 svg 图标的 data URI
function buildIcon(key, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[key]}</svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

Component({
  data: {
    selected: 0,
    list: [],
    hidden: false
  },

  attached() {
    const tabs = [
      { pagePath: '/pages/home/home', text: '首页', key: 'home' },
      { pagePath: '/pages/health/health', text: '记录', key: 'record' },
      { pagePath: '/pages/calendar/calendar', text: '日历', key: 'calendar' },
      { pagePath: '/pages/tools/tools', text: '工具', key: 'tools' },
      { pagePath: '/pages/profile/profile', text: '我的', key: 'profile' }
    ]

    const list = tabs.map(tab => ({
      ...tab,
      icon: buildIcon(tab.key, '#A8A29E'),
      activeIcon: buildIcon(tab.key, '#FFFFFF')
    }))

    this.setData({ list })
  },

  methods: {
    switchTab(e) {
      const { path, index } = e.currentTarget.dataset
      this.setData({ selected: index })
      wx.switchTab({ url: path })
    }
  }
})
