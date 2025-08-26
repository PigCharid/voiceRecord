const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 8015;

// 中间件
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// MongoDB 配置
const uri =
  "mongodb+srv://rllx:rllx2025@voicedb.acktvcu.mongodb.net/?retryWrites=true&w=majority&appName=VoiceDB";
const DATABASE_NAME = "VoiceDB";
const COLLECTION_NAME = "VoiceDB";

// 创建MongoDB客户端
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true
  }
});

// 连接MongoDB
async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("Successfully connected to MongoDB!");

    // 测试连接
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
}

// 保存录音
app.post("/api/recordings", async (req, res) => {
  try {
    const { name, audioData, duration } = req.body;

    if (!name || !audioData) {
      return res.status(400).json({ error: "姓名和音频数据是必需的" });
    }

    const database = client.db(DATABASE_NAME);
    const collection = database.collection(COLLECTION_NAME);

    const recording = {
      name: name.trim(),
      audioData: audioData, // Base64编码的音频数据
      duration: duration || 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await collection.insertOne(recording);

    res.status(201).json({
      success: true,
      message: "录音保存成功",
      id: result.insertedId
    });
  } catch (error) {
    console.error("保存录音错误:", error);
    res.status(500).json({ error: "保存录音失败" });
  }
});

// 获取所有录音
app.get("/api/recordings", async (req, res) => {
  try {
    const database = client.db(DATABASE_NAME);
    try {
      const collection = database.collection(COLLECTION_NAME);

      const recordings = await collection
        .find({})
        .sort({ createdAt: -1 })
        .project({ audioData: 0 }) // 不返回音频数据，只返回元数据
        .toArray();

      res.json({
        success: true,
        recordings: recordings
      });
    } catch (error) {
      console.error("获取录音列表错误:", error);
      res.status(500).json({ error: "获取录音列表失败" });
    }
  } catch (error) {
    console.error("数据库连接错误:", error);
    res.status(500).json({ error: "数据库连接失败" });
  }
});

// 获取单个录音
app.get("/api/recordings/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const database = client.db(DATABASE_NAME);
    const collection = database.collection(COLLECTION_NAME);

    const recording = await collection.findOne({ _id: new ObjectId(id) });

    if (!recording) {
      return res.status(404).json({ error: "录音不存在" });
    }

    res.json({
      success: true,
      recording: recording
    });
  } catch (error) {
    console.error("获取录音错误:", error);
    res.status(500).json({ error: "获取录音失败" });
  }
});

// 删除录音
app.delete("/api/recordings/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const database = client.db(DATABASE_NAME);
    const collection = database.collection(COLLECTION_NAME);

    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "录音不存在" });
    }

    res.json({
      success: true,
      message: "录音删除成功"
    });
  } catch (error) {
    console.error("删除录音错误:", error);
    res.status(500).json({ error: "删除录音失败" });
  }
});

// 健康检查
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// 启动服务器
async function startServer() {
  await connectToMongoDB();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

// 优雅关闭
process.on("SIGINT", async () => {
  console.log("Shutting down server...");
  await client.close();
  process.exit(0);
});

startServer().catch(console.error);
