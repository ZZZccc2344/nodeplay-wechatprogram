// pages/roadmap/roadmap.js
import { ROADMAPS, expandRoadmap } from '../../data/problem-data.js'

Page({
  data: {
    routes: ROADMAPS.map(expandRoadmap)
  },

  onProblemTap(e) {
    const { id, title } = e.currentTarget.dataset
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + encodeURIComponent(id) + '&title=' + encodeURIComponent(title)
    })
  }
})
