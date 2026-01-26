# ngrok 安装指南（Windows）

## 📋 步骤概览

1. 注册 ngrok 账号
2. 下载 ngrok
3. 解压文件
4. 添加到 PATH（可选，但推荐）
5. 配置 authtoken
6. 测试运行

---

## 步骤 1: 注册 ngrok 账号

1. 访问 https://ngrok.com
2. 点击右上角 "Sign up" 注册账号
3. 填写邮箱和密码，完成注册
4. 登录账号

**重要**：注册后需要获取 authtoken，这是免费使用 ngrok 所必需的。

---

## 步骤 2: 获取 authtoken

1. 登录后，访问 Dashboard：https://dashboard.ngrok.com/get-started/your-authtoken
2. 复制显示的 authtoken（格式类似：`2xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`）
3. **保存这个 token**，稍后会用到

---

## 步骤 3: 下载 ngrok

### 方法 A: 使用 PowerShell 下载（推荐）

打开 PowerShell（以管理员身份运行），执行：

```powershell
# 下载 ngrok
Invoke-WebRequest -Uri https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-amd64.zip -OutFile $env:USERPROFILE\Downloads\ngrok.zip

# 查看下载位置
Write-Host "ngrok 已下载到: $env:USERPROFILE\Downloads\ngrok.zip"
```

### 方法 B: 使用浏览器下载

1. 访问：https://ngrok.com/download/windows
2. 点击 "Download for Windows"
3. 保存到 `C:\Users\你的用户名\Downloads\` 目录

---

## 步骤 4: 解压 ngrok

在 PowerShell 中执行：

```powershell
# 解压到当前用户目录
Expand-Archive -Path $env:USERPROFILE\Downloads\ngrok.zip -DestinationPath $env:USERPROFILE\ngrok -Force

# 验证解压成功
Test-Path $env:USERPROFILE\ngrok\ngrok.exe
```

如果显示 `True`，说明解压成功。

---

## 步骤 5: 添加到 PATH（推荐）

### 方法 A: 移动到系统目录（简单）

```powershell
# 复制 ngrok.exe 到系统目录
Copy-Item $env:USERPROFILE\ngrok\ngrok.exe -Destination C:\Windows\System32\ngrok.exe

# 验证
ngrok version
```

如果显示版本号，说明安装成功。

### 方法 B: 添加到 PATH 环境变量（推荐）

1. **打开系统属性**：
   - 按 `Win + R`
   - 输入 `sysdm.cpl`，按回车
   - 点击"高级"标签
   - 点击"环境变量"

2. **编辑 PATH**：
   - 在"用户变量"或"系统变量"中找到 `Path`
   - 点击"编辑"
   - 点击"新建"
   - 输入：`C:\Users\你的用户名\ngrok`
   - 点击"确定"保存所有对话框

3. **验证**：
   - 关闭并重新打开 PowerShell
   - 运行：`ngrok version`
   - 如果显示版本号，说明配置成功

---

## 步骤 6: 配置 authtoken

在 PowerShell 中执行：

```powershell
# 使用步骤 2 中获取的 authtoken
ngrok config add-authtoken 你的authtoken
```

**示例**：
```powershell
ngrok config add-authtoken 2xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

**确认**：如果显示 "Authtoken saved to configuration file"，说明配置成功。

---

## 步骤 7: 测试运行

### 测试 1: 检查版本

```powershell
ngrok version
```

应该显示版本号，例如：`ngrok version 3.x.x`

### 测试 2: 创建测试 tunnel

1. **确保 Web API 正在运行**：
   ```bash
   cd E:\Marsnativ\apps\web
   npm run dev
   ```

2. **在新终端中启动 ngrok**：
   ```powershell
   ngrok http 4000
   ```

3. **查看输出**：
   应该看到类似：
   ```
   Forwarding  https://xxxx-xxxx-xxxx.ngrok-free.app -> http://localhost:4000
   ```

4. **访问 Web 界面**：
   在浏览器中访问：http://localhost:4040
   可以看到 ngrok 的监控界面

---

## 步骤 8: 使用 ngrok 配置移动应用

### 8.1 启动 ngrok

```powershell
ngrok http 4000
```

**保持此终端窗口运行**，不要关闭。

### 8.2 复制 ngrok URL

从输出中复制 `https://xxxx-xxxx-xxxx.ngrok-free.app` URL

### 8.3 更新环境变量

编辑 `E:\Marsnativ\apps\mobile\.env`：

```env
# 注释掉 LAN 模式
# EXPO_PUBLIC_BASE_URL=http://192.168.3.20:4000

# 使用 ngrok tunnel URL
EXPO_PUBLIC_BASE_URL=https://xxxx-xxxx-xxxx.ngrok-free.app
```

将 `xxxx-xxxx-xxxx.ngrok-free.app` 替换为实际的 ngrok URL。

### 8.4 重启 Expo

```bash
cd E:\Marsnativ\apps\mobile
# 停止当前 Expo (Ctrl+C)
npm start
```

---

## 🔍 故障排除

### 问题 1: "ngrok: 无法识别命令"

**原因**：ngrok 未添加到 PATH

**解决方法**：
- 使用完整路径：`C:\Users\你的用户名\ngrok\ngrok.exe http 4000`
- 或按照步骤 5 添加到 PATH

### 问题 2: "authtoken 无效"

**原因**：authtoken 配置错误

**解决方法**：
1. 重新从 Dashboard 复制 authtoken
2. 运行：`ngrok config add-authtoken 新的authtoken`

### 问题 3: "端口已被占用"

**原因**：端口 4000 已被其他程序使用

**解决方法**：
```powershell
# 查找占用端口的进程
netstat -ano | findstr ":4000"

# 结束进程（替换 PID 为实际进程 ID）
taskkill /PID [PID] /F
```

### 问题 4: Windows Defender 阻止下载

**解决方法**：
- 使用 Microsoft Store 安装（推荐）
- 或添加 ngrok 目录到 Windows Defender 排除列表

---

## ✅ 安装完成检查清单

- [ ] ngrok 账号已注册
- [ ] authtoken 已获取
- [ ] ngrok 已下载并解压
- [ ] ngrok 已添加到 PATH（或使用完整路径）
- [ ] authtoken 已配置
- [ ] `ngrok version` 命令可以运行
- [ ] `ngrok http 4000` 可以创建 tunnel
- [ ] 已更新 `.env` 文件使用 ngrok URL
- [ ] Expo 应用已重启

---

## 📝 快速命令参考

```powershell
# 检查版本
ngrok version

# 启动 HTTP tunnel（端口 4000）
ngrok http 4000

# 配置 authtoken
ngrok config add-authtoken 你的token

# 查看配置
ngrok config check

# 查看所有 tunnel
ngrok api tunnels list
```

---

## 🎯 下一步

安装完成后，按照步骤 8 配置移动应用，然后数据库信息和天气预报应该能够正常显示。
