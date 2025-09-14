import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ScrollView,
  Vibration,
} from "react-native";
import { Audio } from "expo-av";

// 本地提示音资源（离线）
// 将实际音频文件放在 expo-timer/assets/sounds
// 如需更换文件名或格式，请同步修改此处 require 路径
const BEEP = require("../assets/sounds/music.wav");
import AdvancedTimePicker from "../components/AdvancedTimePicker";

export default function Index() {
  // 状态管理
  const [firstTime, setFirstTime] = useState("120"); // 第一个计时周期（秒）
  const [secondTime, setSecondTime] = useState("30"); // 第二个计时周期（秒）
  const [totalTime, setTotalTime] = useState("1800"); // 总循环时间（秒）
  const [currentTime, setCurrentTime] = useState(0); // 当前计时器剩余时间
  const [isRunning, setIsRunning] = useState(false); // 计时器是否运行中
  const [currentPhase, setCurrentPhase] = useState(1); // 当前阶段（1或2）
  const [elapsedTotal, setElapsedTotal] = useState(0); // 已过总时间

  // 引用
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const beepRef = useRef<Audio.Sound | null>(null);

  // 预加载提示音
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          allowsRecordingIOS: false,
          staysActiveInBackground: false,
          interruptionModeIOS: 0,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
          interruptionModeAndroid: 1,
        });
        const { sound } = await Audio.Sound.createAsync(BEEP);
        if (!mounted) return;
        beepRef.current = sound;
      } catch (e) {
        // 忽略加载失败，后续走震动降级
      }
    })();
    return () => {
      mounted = false;
      if (beepRef.current) {
        beepRef.current.unloadAsync().catch(() => {});
        beepRef.current = null;
      }
    };
  }, []);

  const playBeep = async () => {
    try {
      if (beepRef.current) {
        await beepRef.current.replayAsync();
        return;
      }
    } catch {}
    // 降级到震动
    Vibration.vibrate(120);
  };

  // 测试播放函数已移除（改用实际倒计时触发）

  // 开始计时
  const startTimer = () => {
    if (!firstTime || !secondTime || !totalTime) {
      Alert.alert("Error", "Please enter all time values");
      return;
    }

    const first = parseInt(firstTime); // 直接使用秒
    const second = parseInt(secondTime); // 直接使用秒
    const total = parseInt(totalTime); // 直接使用秒

    if (
      isNaN(first) ||
      isNaN(second) ||
      isNaN(total) ||
      first <= 0 ||
      second <= 0 ||
      total <= 0
    ) {
      Alert.alert("Error", "Please enter valid positive numbers");
      return;
    }

    if (first + second > total) {
      Alert.alert(
        "Error",
        "Sum of first and second time cannot exceed total time"
      );
      return;
    }

    // 若是暂停后继续，则从当前阶段与剩余时间恢复
    if (!isRunning && (currentTime > 0 || elapsedTotal > 0)) {
      setIsRunning(true);
      // 维持累计已过时间，继续计时
      startTimeRef.current = Date.now() - elapsedTotal * 1000;
      startPhaseTimer(currentTime > 0 ? currentTime : first, currentPhase || 1);
      return;
    }

    // 全新开始
    setIsRunning(true);
    setCurrentPhase(1);
    setCurrentTime(first);
    setElapsedTotal(0);
    startTimeRef.current = Date.now();

    // 开始第一个计时周期
    startPhaseTimer(first, 1);
  };

  // 开始阶段计时器
  const startPhaseTimer = (duration: number, phase: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      // 每秒更新总已过时间，用于总时间倒计时显示
      const elapsed = Date.now() - startTimeRef.current;
      const elapsedSeconds = Math.floor(elapsed / 1000);
      setElapsedTotal(elapsedSeconds);

      setCurrentTime((prev) => {
        if (prev <= 1) {
          // 当前阶段结束
          if (phase === 1) {
            // 第一个阶段结束，开始第二个阶段
            playBeep();
            Alert.alert(
              "Phase 1 Complete",
              `Time's up! Starting phase 2 (${secondTime}s)`
            );
            setCurrentPhase(2);
            setCurrentTime(parseInt(secondTime));
            startPhaseTimer(parseInt(secondTime), 2);
          } else {
            // 第二个阶段结束，检查是否需要循环
            playBeep();
            const elapsed2 = Date.now() - startTimeRef.current;
            const elapsedSeconds2 = Math.floor(elapsed2 / 1000);
            setElapsedTotal(elapsedSeconds2);

            if (elapsedSeconds2 < parseInt(totalTime)) {
              // 继续循环
              Alert.alert("Phase 2 Complete", `Time's up! Starting new cycle`);
              setCurrentPhase(1);
              setCurrentTime(parseInt(firstTime));
              startPhaseTimer(parseInt(firstTime), 1);
            } else {
              // 总时间到，停止计时
              playBeep();
              Alert.alert("Complete", "Total time reached! Timer stopped.");
              stopTimer();
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 停止计时
  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    // 仅暂停，不重置任何数值
    setIsRunning(false);
  };

  // 清除所有输入
  const clearAll = () => {
    // 第一个控件 90 秒，第二个控件 30 秒，第三个控件总时间 30 分钟（1800 秒）
    setFirstTime("90");
    setSecondTime("30");
    setTotalTime("1800");
    // 清除计时状态并复位显示
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
    setCurrentPhase(1);
    setCurrentTime(0);
    setElapsedTotal(0);
  };

  // 格式化时间显示 - 智能单位选择
  const formatTime = (seconds: number) => {
    if (seconds >= 60) {
      // 超过1分钟，显示为分钟:秒
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    } else {
      // 不超过1分钟，显示为秒
      return `${seconds}s`;
    }
  };

  // 格式化总时间显示 - 智能单位选择
  const formatTotalTime = (seconds: number) => {
    if (seconds >= 60) {
      // 超过1分钟，显示为分钟:秒
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    } else {
      // 不超过1分钟，显示为秒
      return `${seconds}s`;
    }
  };

  // 固定为 时:分:秒 格式显示（用于“时间设置显示”区域）
  const formatHMS = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // 运行时用于驱动三个时间选择器的显示值
  const parsedFirst = parseInt(firstTime) || 0;
  const parsedSecond = parseInt(secondTime) || 0;
  const parsedTotal = parseInt(totalTime) || 0;
  const isPaused = !isRunning && (currentTime > 0 || elapsedTotal > 0);
  const displayFirstSeconds = (isRunning || isPaused) && currentPhase === 1 ? currentTime : parsedFirst;
  const displaySecondSeconds = (isRunning || isPaused) && currentPhase === 2 ? currentTime : parsedSecond;
  const displayTotalSeconds = (isRunning || isPaused)
    ? Math.max(parsedTotal - elapsedTotal, 0)
    : parsedTotal;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator
        keyboardShouldPersistTaps="handled"
      >
        {/* 输入区域 */}
        <View style={styles.inputContainer}>
          <View style={styles.inputGroup}>
            <AdvancedTimePicker
              totalSeconds={displayFirstSeconds}
              onTimeChange={(totalSeconds) =>
                setFirstTime(totalSeconds.toString())
              }
              enabled={true}
            />
          </View>

          <View style={styles.inputGroup}>
            <AdvancedTimePicker
              totalSeconds={displaySecondSeconds}
              onTimeChange={(totalSeconds) =>
                setSecondTime(totalSeconds.toString())
              }
              enabled={true}
            />
          </View>

          <View style={styles.inputGroup}>
            <AdvancedTimePicker
              totalSeconds={displayTotalSeconds}
              onTimeChange={(totalSeconds) =>
                setTotalTime(totalSeconds.toString())
              }
              enabled={true}
            />
          </View> 
        </View>

        {/* 时间设置显示 */}
        <View style={styles.timeSettingsContainer}>
          <Text style={styles.settingsTitle}>Time Settings</Text>
          <View style={styles.timeSettingsRow}>
            <View style={styles.timeSettingItem}>
              <Text style={styles.settingLabel}>Phase 1</Text>
              <Text style={styles.settingValue}>
                {formatHMS(parseInt(firstTime))}
              </Text>
            </View>
            <View style={styles.timeSettingItem}>
              <Text style={styles.settingLabel}>Phase 2</Text>
              <Text style={styles.settingValue}>
                {formatHMS(parseInt(secondTime))}
              </Text>
            </View>
            <View style={styles.timeSettingItem}>
              <Text style={styles.settingLabel}>Total</Text>
              <Text style={styles.settingValue}>
                {formatHMS(parseInt(totalTime))}
              </Text>
            </View>
          </View>
        </View>

        {/* 控制按钮 */}
        <View style={styles.buttonContainer}>
          {!isRunning ? (
            <TouchableOpacity style={styles.startButton} onPress={startTimer}>
              <Text style={styles.buttonText}>
                {currentTime > 0 || elapsedTotal > 0 ? "继续" : "Start Timer"}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.stopButton} onPress={stopTimer}>
              <Text style={styles.buttonText}>Stop Timer</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.clearButton} onPress={clearAll}>
            <Text style={styles.buttonText}>Clear All</Text>
          </TouchableOpacity>
        </View>


        
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flexGrow: 1,
    padding: 12,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
    color: "#333",
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#555",
  },
  selectedTimeText: {
    fontSize: 12,
    color: "#007AFF",
    textAlign: "center",
    marginTop: 2,
    fontWeight: "500",
  },
  timeSettingsContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
    color: "#333",
  },
  timeSettingsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  timeSettingItem: {
    alignItems: "center",
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
    fontWeight: "500",
  },
  settingValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#007AFF",
    fontFamily: "monospace",
  },
  input: {
    borderWidth: 2,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    fontSize: 18,
    backgroundColor: "#f9f9f9",
    color: "#333",
  },
  inputEnabled: {
    borderColor: "#007AFF",
    backgroundColor: "#fff",
  },

  timerContainer: {
    alignItems: "center",
    marginBottom: 30,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  phaseText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#007AFF",
    marginBottom: 10,
  },
  timerText: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    fontFamily: "monospace",
  },
  elapsedText: {
    fontSize: 16,
    color: "#666",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 30,
  },
  startButton: {
    backgroundColor: "#34C759",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    minWidth: 96,
    alignItems: "center",
  },
  stopButton: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    minWidth: 120,
    alignItems: "center",
  },
  clearButton: {
    backgroundColor: "#FF9500",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 18,
    minWidth: 96,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  
  instructions: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  instructionText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
    lineHeight: 20,
  },
});
