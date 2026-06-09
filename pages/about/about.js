// pages/about/about.js
Page({
  data: {
    githubUrl: 'https://github.com/ZZZccc2344/nodeplay-wechatprogram'
  },

  copyGitHub(e) {
    const url = (e.currentTarget.dataset && e.currentTarget.dataset.url) || this.data.githubUrl
    wx.setClipboardData({
      data: url,
      success: () => {
        wx.showToast({
          title: 'GitHub 地址已复制',
          icon: 'success',
          duration: 1500
        })
      },
      fail: (err) => {
        wx.showToast({
          title: '复制失败',
          icon: 'none',
          duration: 1500
        })
        console.error('[about] setClipboardData fail', err)
      }
    })
  }
})
