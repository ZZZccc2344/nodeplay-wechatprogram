// pages/home/home.js
import { HOT100_CATEGORIES } from '../../data/problem-data.js'

function totalCount(categories) {
  return categories.reduce(function (sum, cat) { return sum + cat.problems.length }, 0)
}

Page({
  data: {
    categories: HOT100_CATEGORIES,
    totalProblems: totalCount(HOT100_CATEGORIES),
    readyCount: HOT100_CATEGORIES.reduce(function (sum, cat) {
      return sum + cat.problems.filter(function (p) { return p.hasSandbox }).length
    }, 0)
  },

  onCardTap(e) {
    const { id, title } = e.currentTarget.dataset
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + encodeURIComponent(id) + '&title=' + encodeURIComponent(title)
    })
  },

  onRoadmapTap() {
    wx.navigateTo({ url: '/pages/roadmap/roadmap' })
  }
})
