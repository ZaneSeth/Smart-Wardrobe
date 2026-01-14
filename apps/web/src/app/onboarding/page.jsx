"use client";

import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

export default function OnboardingPage() {
  const { data: user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(1);

  // 基本信息
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  // 偏好设置
  const [preferredStyles, setPreferredStyles] = useState([]);
  const [colorPreferences, setColorPreferences] = useState([]);
  const [defaultSeason, setDefaultSeason] = useState("spring_summer");

  const styleOptions = [
    { value: "casual", label: "休闲", icon: "👕" },
    { value: "business", label: "商务", icon: "👔" },
    { value: "sport", label: "运动", icon: "🏃" },
    { value: "elegant", label: "优雅", icon: "👗" },
    { value: "street", label: "街头", icon: "🧥" },
    { value: "vintage", label: "复古", icon: "🎩" },
  ];

  const colorOptions = [
    { value: "black", label: "黑色", hex: "#000000" },
    { value: "white", label: "白色", hex: "#FFFFFF" },
    { value: "gray", label: "灰色", hex: "#808080" },
    { value: "blue", label: "蓝色", hex: "#3B82F6" },
    { value: "red", label: "红色", hex: "#EF4444" },
    { value: "green", label: "绿色", hex: "#10B981" },
    { value: "yellow", label: "黄色", hex: "#F59E0B" },
    { value: "pink", label: "粉色", hex: "#EC4899" },
    { value: "purple", label: "紫色", hex: "#8B5CF6" },
    { value: "brown", label: "棕色", hex: "#92400E" },
  ];

  const seasonOptions = [
    { value: "spring_summer", label: "春夏", icon: "🌸" },
    { value: "fall_winter", label: "秋冬", icon: "🍂" },
    { value: "all_season", label: "四季", icon: "🌈" },
  ];

  useEffect(() => {
    if (!userLoading && !user) {
      if (typeof window !== "undefined") {
        window.location.href = "/account/signin";
      }
      return;
    }

    // 从 localStorage 读取注册时保存的用户名
    if (typeof window !== "undefined") {
      const pendingUsername = localStorage.getItem("pendingUsername");
      if (pendingUsername) {
        setUsername(pendingUsername);
      }
    }
  }, [user, userLoading]);

  const toggleStyle = (style) => {
    setPreferredStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style],
    );
  };

  const toggleColor = (color) => {
    setColorPreferences((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
    );
  };

  const handleNext = () => {
    if (step === 1) {
      if (!username.trim()) {
        setError("请输入用户名");
        return;
      }
      setError(null);
      setStep(2);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      // 保存用户资料
      const profileRes = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          bio: bio.trim(),
        }),
      });

      if (!profileRes.ok) {
        throw new Error("保存用户资料失败");
      }

      // 保存用户偏好
      const preferencesRes = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferred_styles: preferredStyles,
          color_preferences: colorPreferences,
          default_season: defaultSeason,
          enable_wardrobe_suggestions: true,
          enable_outfit_reminders: true,
        }),
      });

      if (!preferencesRes.ok) {
        throw new Error("保存偏好设置失败");
      }

      // 清除 localStorage
      if (typeof window !== "undefined") {
        localStorage.removeItem("pendingUsername");
        // 跳转到主页
        window.location.href = "/";
      }
    } catch (err) {
      console.error("保存失败:", err);
      setError(err.message || "保存失败，请重试");
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 py-12">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {/* 进度指示器 */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div
                className={`flex items-center ${
                  step >= 1 ? "text-purple-600" : "text-gray-400"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    step >= 1 ? "bg-purple-600 text-white" : "bg-gray-200"
                  }`}
                >
                  1
                </div>
                <span className="ml-2 font-medium hidden sm:inline">
                  基本信息
                </span>
              </div>
              <div className="flex-1 h-1 mx-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-purple-600 transition-all duration-500 ${
                    step >= 2 ? "w-full" : "w-0"
                  }`}
                ></div>
              </div>
              <div
                className={`flex items-center ${
                  step >= 2 ? "text-purple-600" : "text-gray-400"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    step >= 2 ? "bg-purple-600 text-white" : "bg-gray-200"
                  }`}
                >
                  2
                </div>
                <span className="ml-2 font-medium hidden sm:inline">
                  偏好设置
                </span>
              </div>
            </div>
          </div>

          {/* 步骤 1: 基本信息 */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <div className="text-5xl mb-3">👤</div>
                <h2 className="text-2xl font-bold text-gray-800">
                  完善您的个人信息
                </h2>
                <p className="text-gray-500 mt-2">让我们更了解您</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  用户名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="您的昵称"
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  个人简介 <span className="text-gray-400">(可选)</span>
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="简单介绍一下自己..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all resize-none"
                />
              </div>

              {error && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleNext}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl px-4 py-3 font-semibold hover:from-purple-700 hover:to-pink-700 transform hover:scale-[1.02] transition-all shadow-lg"
              >
                下一步
              </button>
            </div>
          )}

          {/* 步骤 2: 偏好设置 */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center mb-6">
                <div className="text-5xl mb-3">✨</div>
                <h2 className="text-2xl font-bold text-gray-800">
                  设置您的偏好
                </h2>
                <p className="text-gray-500 mt-2">
                  帮助我们为您推荐最合适的搭配
                </p>
              </div>

              {/* 风格偏好 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  喜欢的风格
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {styleOptions.map((style) => (
                    <button
                      key={style.value}
                      type="button"
                      onClick={() => toggleStyle(style.value)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        preferredStyles.includes(style.value)
                          ? "border-purple-500 bg-purple-50 text-purple-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="text-3xl mb-1">{style.icon}</div>
                      <div className="font-medium text-sm">{style.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 颜色偏好 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  喜欢的颜色
                </label>
                <div className="grid grid-cols-5 gap-3">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => toggleColor(color.value)}
                      className={`relative aspect-square rounded-xl border-2 transition-all ${
                        colorPreferences.includes(color.value)
                          ? "border-purple-500 scale-110"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      style={{ backgroundColor: color.hex }}
                    >
                      {colorPreferences.includes(color.value) && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div
                            className={`text-2xl ${
                              color.value === "white" ||
                              color.value === "yellow"
                                ? "drop-shadow-md"
                                : ""
                            }`}
                          >
                            ✓
                          </div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* 默认季节 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  当前季节
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {seasonOptions.map((season) => (
                    <button
                      key={season.value}
                      type="button"
                      onClick={() => setDefaultSeason(season.value)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        defaultSeason === season.value
                          ? "border-purple-500 bg-purple-50 text-purple-700"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="text-3xl mb-1">{season.icon}</div>
                      <div className="font-medium text-sm">{season.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-100 text-gray-700 rounded-xl px-4 py-3 font-semibold hover:bg-gray-200 transition-all"
                >
                  上一步
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl px-4 py-3 font-semibold hover:from-purple-700 hover:to-pink-700 transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
                >
                  {loading ? "保存中..." : "完成"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
