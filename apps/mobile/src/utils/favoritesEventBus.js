// 简单的事件总线来通知收藏数据更新
class FavoritesEventBus {
  constructor() {
    this.listeners = [];
  }

  // 添加监听器
  subscribe(listener) {
    this.listeners.push(listener);

    // 返回取消订阅的函数
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  // 触发事件
  emit() {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (error) {
        console.error("Error in favorites event listener:", error);
      }
    });
  }
}

// 创建单例实例
const favoritesEventBus = new FavoritesEventBus();

export default favoritesEventBus;
