const { RECOMMEND_URL } = require('../../utils/links.js')

Page({
  data: {
    url: RECOMMEND_URL
  },

  onLoad(options) {
    const url = options && options.url ? decodeURIComponent(options.url) : RECOMMEND_URL
    this.setData({ url })
  },

  copyLink() {
    wx.setClipboardData({
      data: this.data.url,
      success: () => {
        wx.showModal({
          title: '链接已复制',
          content: '请粘贴到浏览器中打开',
          showCancel: false,
          confirmText: '知道了'
        })
      },
      fail: () => {
        wx.showToast({ title: '复制失败', icon: 'none' })
      }
    })
  }
})
