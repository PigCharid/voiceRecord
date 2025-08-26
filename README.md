# 语音录制工具

一个完整的语音录制和提交系统，支持录音、播放、提交到 MongoDB 数据库。

## 功能特性

- 🎤 实时语音录制
- 🎵 自定义音频播放器
- 💾 录音数据保存到 MongoDB
- 📱 响应式设计
- ✅ 实时状态反馈
- 🔄 录音重录功能

## 技术栈

### 前端

- React 19
- Vite
- 原生 Web Audio API

### 后端

- Node.js
- Express.js
- MongoDB

## 快速开始

### 1. 安装依赖

```bash
# 安装前端依赖
npm install

# 安装后端依赖
cd server
npm install
```

### 2. 启动服务

```bash
# 启动后端服务器 (在server目录下)
cd server
npm start

# 启动前端开发服务器 (在项目根目录下)
npm run dev
```

### 3. 访问应用

- 前端: http://localhost:5173
- 后端 API: http://localhost:3001

## 使用流程

### 用户界面 (/)

用户只能看到录音功能，界面简洁易用：

1. **开始录音**: 点击"开始录音"按钮，允许麦克风权限
2. **朗读文本**: 按照提示朗读指定文本
3. **结束录音**: 点击"结束录音"按钮
4. **试听录音**: 使用内置播放器试听录音效果
5. **输入姓名**: 在输入框中输入姓名
6. **提交录音**: 点击"提交"按钮将录音保存到数据库
7. **重新录制**: 如需重新录制，点击"重新录制"按钮

### 管理员功能 (/records)

记录页面仅供管理员使用，用户界面中已隐藏：

1. **查看录音列表**: 显示所有已保存的录音记录
2. **播放录音**: 点击"播放"按钮在线试听录音
3. **下载录音**: 点击"下载"按钮将录音文件保存到本地
4. **删除录音**: 点击"删除"按钮移除不需要的录音记录

> **注意**: 记录页面通过直接访问 `/records` 路径可以使用，但在用户界面中已隐藏导航链接。

## API 接口

### 保存录音

```
POST /api/recordings
Content-Type: application/json

{
  "name": "用户姓名",
  "audioData": "base64编码的音频数据",
  "duration": 录音时长(秒)
}
```

### 获取录音列表

```
GET /api/recordings
```

### 获取单个录音

```
GET /api/recordings/:id
```

### 删除录音

```
DELETE /api/recordings/:id
```

## 数据库配置

项目使用 MongoDB Atlas 云数据库，配置信息在 `server/server.js` 中：

```javascript
const uri =
  "mongodb+srv://rllx:rllx2025@voicedb.acktvcu.mongodb.net/?retryWrites=true&w=majority&appName=VoiceDB";
const DATABASE_NAME = "VoiceDB";
const COLLECTION_NAME = "VoiceDB";
```

## 项目结构

```
voicerecord/
├── src/
│   ├── App.jsx                    # 主应用组件（路由配置）
│   ├── App.css                    # 样式文件
│   ├── main.jsx                   # 应用入口
│   └── components/
│       ├── Navigation.jsx         # 导航组件
│       ├── RecordPage.jsx         # 录音页面组件
│       └── RecordsPage.jsx        # 记录页面组件
├── server/
│   ├── server.js                  # 后端服务器
│   └── package.json               # 后端依赖
├── public/                        # 静态资源
└── package.json                   # 前端依赖
```

## 开发说明

### 前端特性

- 使用 React Hooks 管理状态
- React Router 实现页面路由
- 自定义音频播放器组件
- 实时录音时长显示
- 录音记录管理和下载功能
- 优雅的错误处理和用户反馈

### 后端特性

- RESTful API 设计
- MongoDB 数据持久化
- CORS 跨域支持
- 错误处理和日志记录

## 注意事项

1. 确保浏览器支持 Web Audio API
2. 需要麦克风权限才能录音
3. 录音格式为 WebM，兼容现代浏览器
4. 音频数据以 Base64 格式传输和存储

## 故障排除

### 常见问题

1. **无法录音**: 检查浏览器麦克风权限
2. **提交失败**: 确认后端服务器正在运行
3. **数据库连接失败**: 检查 MongoDB 连接字符串

### 调试

- 前端控制台查看错误信息
- 后端日志查看服务器状态
- 使用浏览器开发者工具检查网络请求

## 许可证

MIT License
