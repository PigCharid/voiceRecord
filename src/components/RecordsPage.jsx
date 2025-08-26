import React, { useState, useEffect } from "react";

const AudioPlayer = ({ src, finalDuration }) => {
  const audioEl = React.useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [canInteract, setCanInteract] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 元数据加载后拿到总时长
  const onLoadedMetadata = () => {
    if (audioEl.current) {
      const audioDuration = audioEl.current.duration;
      const finalDur =
        isFinite(audioDuration) && audioDuration > 0
          ? audioDuration
          : finalDuration;
      setDuration(finalDur);
      setCanInteract(true);
      setIsLoading(false);
    }
  };

  // 音频可以播放时
  const onCanPlay = () => {
    if (audioEl.current && duration === 0) {
      const audioDuration = audioEl.current.duration;
      const finalDur =
        isFinite(audioDuration) && audioDuration > 0
          ? audioDuration
          : finalDuration;
      setDuration(finalDur);
      setCanInteract(true);
      setIsLoading(false);
    }
  };

  // 时间更新
  const onTimeUpdate = () => {
    if (audioEl.current) {
      setCurrent(audioEl.current.currentTime || 0);
    }
  };

  const togglePlay = async () => {
    if (!audioEl.current) return;
    if (isPlaying) {
      audioEl.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioEl.current.play();
        setIsPlaying(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  // 拖动进度条
  const onSeek = e => {
    if (!audioEl.current) return;
    const t = Number(e.target.value);
    audioEl.current.currentTime = t;
    setCurrent(t);
  };

  // 播放结束重置
  const onEnded = () => {
    setIsPlaying(false);
    setCurrent(0);
  };

  // 当 src 变化时，重置状态
  useEffect(() => {
    setIsPlaying(false);
    setCurrent(0);
    setDuration(0);
    setCanInteract(false);
    setIsLoading(true);
  }, [src]);

  // 辅助显示函数
  const format = s => {
    if (!Number.isFinite(s)) return "0:00";
    const mm = Math.floor(s / 60);
    const ss = Math.floor(s % 60);
    return `${mm}:${ss.toString().padStart(2, "0")}`;
  };

  return (
    <div className="audio-player">
      <audio
        ref={audioEl}
        src={src || ""}
        onLoadedMetadata={onLoadedMetadata}
        onCanPlay={onCanPlay}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        preload="metadata"
      />
      <button
        className="ap-btn"
        onClick={togglePlay}
        disabled={!src || !canInteract || isLoading}
        aria-label={isPlaying ? "暂停" : "播放"}
      >
        {isLoading ? "加载中..." : isPlaying ? "暂停" : "播放"}
      </button>

      <div className="ap-time">{format(current)}</div>

      <input
        className="ap-seek"
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={Math.min(current, duration || 0)}
        onChange={onSeek}
        disabled={!src || !canInteract}
        aria-label="进度"
      />

      <div className="ap-duration">{format(duration)}</div>
    </div>
  );
};

const RecordsPage = () => {
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRecording, setSelectedRecording] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");

  // 获取录音列表
  const fetchRecordings = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:3001/api/recordings");
      if (response.ok) {
        const data = await response.json();
        setRecordings(data.recordings);
      } else {
        setError("获取录音列表失败");
      }
    } catch {
      setError("网络错误，请检查连接");
    } finally {
      setLoading(false);
    }
  };

  // 获取单个录音的音频数据
  const fetchAudioData = async id => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/recordings/${id}`
      );
      if (response.ok) {
        const data = await response.json();
        const audioData = data.recording.audioData;
        const audioBlob = new Blob(
          [Uint8Array.from(atob(audioData), c => c.charCodeAt(0))],
          { type: "audio/webm" }
        );
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        return url;
      } else {
        setError("获取音频数据失败");
      }
    } catch {
      setError("网络错误，请检查连接");
    }
  };

  // 播放录音
  const handlePlay = async recording => {
    setSelectedRecording(recording);
    if (!audioUrl || selectedRecording?._id !== recording._id) {
      const url = await fetchAudioData(recording._id);
      if (url) {
        setAudioUrl(url);
      }
    }
  };

  // 下载录音
  const handleDownload = async recording => {
    try {
      const response = await fetch(
        `http://localhost:3001/api/recordings/${recording._id}`
      );
      if (response.ok) {
        const data = await response.json();
        const audioData = data.recording.audioData;
        const audioBlob = new Blob(
          [Uint8Array.from(atob(audioData), c => c.charCodeAt(0))],
          { type: "audio/webm" }
        );

        const url = URL.createObjectURL(audioBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${recording.name}_${
          new Date(recording.createdAt).toISOString().split("T")[0]
        }.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        setError("下载失败");
      }
    } catch {
      setError("下载失败，请检查网络连接");
    }
  };

  // 删除录音
  const handleDelete = async id => {
    if (!window.confirm("确定要删除这条录音吗？")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:3001/api/recordings/${id}`,
        {
          method: "DELETE"
        }
      );

      if (response.ok) {
        setRecordings(recordings.filter(r => r._id !== id));
        if (selectedRecording?._id === id) {
          setSelectedRecording(null);
          setAudioUrl("");
        }
      } else {
        setError("删除失败");
      }
    } catch {
      setError("删除失败，请检查网络连接");
    }
  };

  // 格式化日期
  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleString("zh-CN");
  };

  // 格式化时长
  const formatDuration = duration => {
    const minutes = Math.floor(duration / 60);
    const seconds = Math.floor(duration % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    fetchRecordings();
  }, []);

  // 清理音频URL
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  if (loading) {
    return (
      <div className="voice-recorder-container">
        <div className="container">
          <h2>录音记录</h2>
          <div className="loading">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="voice-recorder-container">
      <div className="container">
        <h2>录音记录</h2>

        {error && <div className="error-message">{error}</div>}

        {recordings.length === 0 ? (
          <div className="no-recordings">
            <p>暂无录音记录</p>
          </div>
        ) : (
          <div className="recordings-list">
            {recordings.map(recording => (
              <div key={recording._id} className="recording-item">
                <div className="recording-info">
                  <h3>{recording.name}</h3>
                  <p>时长: {formatDuration(recording.duration)}</p>
                  <p>创建时间: {formatDate(recording.createdAt)}</p>
                </div>

                <div className="recording-actions">
                  <button
                    className="btn-play"
                    onClick={() => handlePlay(recording)}
                  >
                    播放
                  </button>
                  <button
                    className="btn-download"
                    onClick={() => handleDownload(recording)}
                  >
                    下载
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(recording._id)}
                  >
                    删除
                  </button>
                </div>

                {selectedRecording?._id === recording._id && audioUrl && (
                  <div className="audio-player-container">
                    <AudioPlayer
                      src={audioUrl}
                      finalDuration={recording.duration}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecordsPage;
