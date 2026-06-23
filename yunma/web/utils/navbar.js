// 计算自定义导航栏高度（状态栏 + 胶囊按钮区）
// 返回 { statusBarHeight, navBarHeight }，单位 px
function getNavBarInfo() {
  const sysInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
  const statusBarHeight = sysInfo.statusBarHeight || 20

  let navBarHeight = 44
  if (wx.getMenuButtonBoundingClientRect) {
    const menu = wx.getMenuButtonBoundingClientRect()
    // 导航栏高度 = (胶囊顶部 - 状态栏高度) * 2 + 胶囊高度
    navBarHeight = (menu.top - statusBarHeight) * 2 + menu.height
  }

  return { statusBarHeight, navBarHeight }
}

module.exports = { getNavBarInfo }
