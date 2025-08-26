import React, { useState, useRef, useEffect, useCallback } from "react";

const AudioPlayer = ({ src, finalDuration }) => {
  const audioEl = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [canInteract, setCanInteract] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 元数据加载后拿到总时长
  const onLoadedMetadata = () => {
    if (audioEl.current) {
      const audioDuration = audioEl.current.duration;
      // 如果音频元素无法获取时长，使用传入的finalDuration
      const finalDur =
        isFinite(audioDuration) && audioDuration > 0
          ? audioDuration
          : finalDuration;
      setDuration(finalDur);
      setCanInteract(true);
      setIsLoading(false);
      console.log("音频元数据加载完成，时长:", finalDur);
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
      console.log("音频可以播放，时长:", finalDur);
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

const RecordPage = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [finalDuration, setFinalDuration] = useState(0);
  const [name, setName] = useState("");
  const [canSubmit, setCanSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const startTimeRef = useRef(null);
  const recordingTimerRef = useRef(null);

  // 检查是否可以提交
  useEffect(() => {
    setCanSubmit(name.trim() !== "" && audioBlob !== null);
  }, [name, audioBlob]);

  // 清理音频URL
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // 更新录音时间显示
  const updateRecordingTime = useCallback(() => {
    if (startTimeRef.current) {
      const currentTime = Date.now();
      const duration = ((currentTime - startTimeRef.current) / 1000).toFixed(1);
      setRecordingDuration(parseFloat(duration));
    }
  }, []);

  // 开始录音
  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = e => {
        audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstart = () => {
        startTimeRef.current = Date.now();
        setIsRecording(true);
        setRecordingDuration(0);
        recordingTimerRef.current = setInterval(updateRecordingTime, 100);
      };

      mediaRecorderRef.current.onstop = () => {
        const endTime = Date.now();
        const duration = ((endTime - startTimeRef.current) / 1000).toFixed(1);
        clearInterval(recordingTimerRef.current);

        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);

        setAudioBlob(blob);
        setAudioUrl(url);
        setFinalDuration(parseFloat(duration));
        setIsRecording(false);

        // 释放麦克风权限
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
    } catch (err) {
      console.error(err);
      setMessage({ type: "error", text: "无法访问麦克风，请检查权限！" });
      setTimeout(() => setMessage({ type: "", text: "" }), 5000);
    }
  };

  // 结束录音
  const handleStopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    }
  };

  // 重新录制
  const handleReset = () => {
    setIsRecording(false);
    setAudioBlob(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setRecordingDuration(0);
    setFinalDuration(0);
    audioChunksRef.current = [];

    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
  };

  // 提交
  const handleSubmit = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setMessage({ type: "error", text: "请输入姓名" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return;
    }
    if (!audioBlob) {
      setMessage({ type: "error", text: "请先录音再提交" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return;
    }

    setIsSubmitting(true);

    try {
      // 将音频Blob转换为Base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Audio = reader.result.split(",")[1]; // 移除data:audio/webm;base64,前缀

        const response = await fetch("http://localhost:3001/api/recordings", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: trimmedName,
            audioData: base64Audio,
            duration: finalDuration
          })
        });

        if (response.ok) {
          const result = await response.json();
          setMessage({
            type: "success",
            text: `提交成功！录音ID: ${result.id}`
          });
          // 提交成功后重置表单
          handleReset();
          setName("");
          // 3秒后清除成功消息
          setTimeout(() => setMessage({ type: "", text: "" }), 3000);
        } else {
          const errorData = await response.json();
          setMessage({
            type: "error",
            text: `提交失败: ${errorData.error || "未知错误"}`
          });
          // 5秒后清除错误消息
          setTimeout(() => setMessage({ type: "", text: "" }), 5000);
        }
        setIsSubmitting(false);
      };

      reader.onerror = () => {
        setMessage({ type: "error", text: "音频文件读取失败" });
        setIsSubmitting(false);
        setTimeout(() => setMessage({ type: "", text: "" }), 5000);
      };

      reader.readAsDataURL(audioBlob);
    } catch (error) {
      console.error("提交错误:", error);
      setMessage({ type: "error", text: "提交失败，请检查网络连接" });
      setIsSubmitting(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 5000);
    }
  };

  return (
    <div className="voice-recorder-container">
      <div className="container">
        <h2>语音采集工具</h2>

        <div className="text-box">
          请朗读以下文字：
          <br />
          你好，这是一个语音采集测试。
        </div>

        {isRecording && <div className="recording">正在录音...</div>}

        {isRecording && (
          <div className="recording-time">
            录音时长: {recordingDuration.toFixed(1)} 秒
          </div>
        )}

        <div className="buttons">
          <button
            className="btn-start"
            onClick={handleStartRecording}
            disabled={isRecording || audioBlob !== null}
          >
            开始录音
          </button>
          <button
            className="btn-stop"
            onClick={handleStopRecording}
            disabled={!isRecording}
          >
            结束录音
          </button>
        </div>

        {/* 自定义播放器（替代"试听"按钮） */}
        {audioUrl && (
          <>
            <AudioPlayer src={audioUrl} finalDuration={finalDuration} />
            <div className="buttons">
              <button className="btn-reset" onClick={handleReset}>
                重新录制
              </button>
            </div>
          </>
        )}

        {finalDuration > 0 && (
          <div className="audio-info">
            音频时长: {finalDuration.toFixed(1)} 秒
          </div>
        )}

        {message.text && (
          <div
            className={
              message.type === "success" ? "success-message" : "error-message"
            }
          >
            {message.text}
          </div>
        )}

        <div className="form-row">
          <input
            type="text"
            placeholder="请输入姓名"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <button
            className="btn-submit"
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting}
          >
            {isSubmitting ? "提交中..." : "提交"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecordPage;
