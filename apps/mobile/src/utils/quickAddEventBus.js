/**
 * 🚀 快速添加事件总线
 * 用于在衣橱页面快速添加和 add-item 页面之间传递数据
 * 避免 Expo Router 路由参数的限制和问题
 */

class QuickAddEventBus {
  constructor() {
    this.pendingData = null; // 存储待传递的数据
    this.clearTimer = null; // 自动清理定时器
  }

  /**
   * 设置待添加的图片数据
   * @param {Object} data - 图片数据
   * @param {string} data.type - 类型：'single' 或 'batch'
   * @param {string} data.imageUri - 单张图片URI（type='single'时）
   * @param {Array} data.images - 多张图片数组（type='batch'时）
   * @param {string} data.source - 来源：'camera' 或 'library'
   */
  setPendingData(data) {
    console.log("📦 [QuickAddEventBus] 设置待传递数据:", {
      type: data.type,
      source: data.source,
      imageCount: data.type === "batch" ? data.images?.length : 1,
      timestamp: new Date().toISOString(),
    });

    this.pendingData = data;

    // 🔧 设置5分钟超时自动清理，防止数据残留
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
    }

    this.clearTimer = setTimeout(
      () => {
        if (this.pendingData === data) {
          console.log("⏰ [QuickAddEventBus] 数据超时自动清除");
          this.pendingData = null;
        }
      },
      5 * 60 * 1000,
    ); // 5分钟
  }

  /**
   * 获取并清除待添加的数据（消费数据）
   * @returns {Object|null} 待传递的数据
   */
  consumePendingData() {
    const data = this.pendingData;
    this.pendingData = null;

    // 清除定时器
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }

    if (data) {
      console.log("📭 [QuickAddEventBus] 消费待传递数据:", {
        type: data.type,
        source: data.source,
        timestamp: new Date().toISOString(),
      });
    }

    return data;
  }

  /**
   * 检查是否有待传递的数据
   * @returns {boolean}
   */
  hasPendingData() {
    return this.pendingData !== null;
  }

  /**
   * 清空所有数据
   */
  clear() {
    if (this.clearTimer) {
      clearTimeout(this.clearTimer);
      this.clearTimer = null;
    }
    this.pendingData = null;
    console.log("🧹 [QuickAddEventBus] 已清空");
  }
}

// 导出单例
export default new QuickAddEventBus();
