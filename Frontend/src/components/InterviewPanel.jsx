import { useEffect, useRef, useState, useCallback, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Mic,
  MicOff,
  Volume2,
  LoaderCircle,
  ShieldAlert,
} from "lucide-react";
import Interviewpanel from "../assets/Interviewpanel.mp4";
import { AppContext } from "../context/AppContext";

const MAX_WARNINGS = 1;

const formatTime = (seconds) => {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return { m, s };
};

export default function InterviewPanel() {
  const { backendUrl, getAuthHeaders } = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();

  const { questions, duration, sessionId } = location.state || {
    questions: [],
    duration: 30,
    sessionId: null,
  };

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(
    duration ? Number(duration) * 60 : 60 * 5
  );
  const [listening, setListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [warnings, setWarnings] = useState(0);
  const [userStream, setUserStream] = useState(null);

  const recognitionRef = useRef(null);
  const userVideoRef = useRef(null);
  const userStreamRef = useRef(null);
  const listeningRef = useRef(false);
  const currentQuestionIndex = useRef(0);
  const fullTranscriptRef = useRef("");
  const isManuallyStopped = useRef(false);
  const warningInProgress = useRef(false);
  const warningTimeoutRef = useRef(null);
  const lastWarningReasonRef = useRef("");
  const initializedRef = useRef(false);

  const stopMediaAndSpeech = useCallback(() => {
    if (userStreamRef.current) {
      userStreamRef.current.getTracks().forEach((track) => track.stop());
      userStreamRef.current = null;
    }
    if (recognitionRef.current) {
      isManuallyStopped.current = true;
      listeningRef.current = false;
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore if already stopped
      }
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakQuestion = useCallback((text) => {
    if ("speechSynthesis" in window) {
      setIsSpeaking(true);
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      synth.speak(utterance);
    } else {
      console.warn("Web Speech Synthesis API is not supported in this browser.");
      setIsSpeaking(false);
    }
  }, []);

  // Fullscreen + back navigation block
  useEffect(() => {
    const enterFullscreen = async () => {
      try {
        const elem = document.documentElement;
        if (elem.requestFullscreen) await elem.requestFullscreen();
        else if (elem.mozRequestFullScreen) await elem.mozRequestFullScreen();
        else if (elem.webkitRequestFullscreen)
          await elem.webkitRequestFullscreen();
        else if (elem.msRequestFullscreen) await elem.msRequestFullscreen();
      } catch {
        // Browser may block fullscreen if not triggered by direct user gesture
      }
    };
    enterFullscreen();

    window.history.pushState(null, null, window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, null, window.location.href);
      alert("⚠️ You can leave only by clicking Submit & Leave button.");
    };
    window.addEventListener("popstate", handlePopState);

    const preventEscExit = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        alert("⚠️ Exit is only allowed using Submit & Leave button.");
      }
    };
    document.addEventListener("keydown", preventEscExit);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("keydown", preventEscExit);
    };
  }, []);

  // Proctoring side-effects
  useEffect(() => {
    if (warnings === 0) return;

    const reason = lastWarningReasonRef.current;
    if (warnings > MAX_WARNINGS) {
      stopMediaAndSpeech();
      navigate("/disqualified");
      alert(
        `Interview Terminated: ${reason}. You have exceeded the maximum number of warnings.`
      );
    } else {
      alert(`Warning ${warnings}/${MAX_WARNINGS}: ${reason}`);
    }
  }, [warnings, navigate, stopMediaAndSpeech]);

  const handleWarning = useCallback((reason) => {
    if (warningInProgress.current) return;
    warningInProgress.current = true;

    lastWarningReasonRef.current = reason;
    setWarnings((prevWarnings) => prevWarnings + 1);

    warningTimeoutRef.current = setTimeout(() => {
      warningInProgress.current = false;
    }, 3000);
  }, []);

  // Detect tab switching
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleWarning(
          "Do not switch tabs or minimize the window during the interview."
        );
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [handleWarning]);

  // Clear pending warning timeout on unmount
  useEffect(() => {
    return () => {
      if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    };
  }, []);

  // Acquire and clean up user camera/mic stream properly via ref
  useEffect(() => {
    let active = true;
    navigator.mediaDevices
      .getUserMedia({ audio: true, video: true })
      .then((stream) => {
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        userStreamRef.current = stream;
        setUserStream(stream);
      })
      .catch((err) => {
        console.error("Error accessing media devices.", err);
        alert("Please allow camera and microphone access to continue.");
      });

    return () => {
      active = false;
      stopMediaAndSpeech();
    };
  }, [stopMediaAndSpeech]);

  // Attach media stream to video element (single effect, no duplicate)
  useEffect(() => {
    if (userStream && userVideoRef.current) {
      userVideoRef.current.srcObject = userStream;
    }
  }, [userStream]);

  // Ask the first question once
  useEffect(() => {
    if (!initializedRef.current && questions && questions.length > 0) {
      initializedRef.current = true;
      const firstQuestion = questions[0];
      setMessages([{ sender: "ai", text: firstQuestion.text }]);
      speakQuestion(firstQuestion.text);
    }
  }, [questions, speakQuestion]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLeave = async () => {
    if (!sessionId) {
      stopMediaAndSpeech();
      alert("Error: No session ID found. Cannot save your results.");
      navigate("/");
      return;
    }

    stopMediaAndSpeech();
    setIsAnalyzing(true);

    // Format chat messages into Q&A transcript
    const transcript = [];
    let currentAnswer = "";
    messages.forEach((msg) => {
      if (msg.sender === "ai") {
        if (currentAnswer && transcript.length > 0) {
          transcript[transcript.length - 1].answer = currentAnswer.trim();
        }
        currentAnswer = "";
        transcript.push({ question: msg.text, answer: "" });
      } else {
        currentAnswer += msg.text + " ";
      }
    });

    if (currentAnswer && transcript.length > 0) {
      transcript[transcript.length - 1].answer = currentAnswer.trim();
    }

    try {
      const response = await fetch(
        `${backendUrl}/api/feedback/${sessionId}/analyze`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
          body: JSON.stringify({ transcript }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to get analysis from the server."
        );
      }

      navigate("/result", { state: { feedback: result.feedback } });
    } catch (error) {
      console.error("Error analyzing interview:", error);
      alert(`Sorry, we couldn't analyze your results: ${error.message}`);
      navigate("/result", { state: { feedback: null } });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const { m, s } = formatTime(timeLeft);

  const sendMessage = () => {
    if (!input.trim() || isSpeaking) return;

    setMessages((prev) => [...prev, { sender: "me", text: input.trim() }]);
    setInput("");
    fullTranscriptRef.current = "";

    if (listeningRef.current && recognitionRef.current) {
      isManuallyStopped.current = true;
      listeningRef.current = false;
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore if already stopped
      }
      setListening(false);
    }

    currentQuestionIndex.current += 1;
    if (currentQuestionIndex.current < questions.length) {
      const nextQuestion = questions[currentQuestionIndex.current];
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: nextQuestion.text },
      ]);
      speakQuestion(nextQuestion.text);
    } else {
      const closingMessage =
        "Thank you for your time. The interview is complete.";
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: closingMessage },
      ]);
      speakQuestion(closingMessage);
    }
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser.");
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        let interimTranscript = "";
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript.trim().length > 0) {
          fullTranscriptRef.current += finalTranscript + " ";
        }

        setInput(fullTranscriptRef.current + interimTranscript);
      };

      // Use refs instead of stale React state inside event callbacks
      recognition.onend = () => {
        if (listeningRef.current && !isManuallyStopped.current) {
          try {
            recognition.start();
          } catch {
            listeningRef.current = false;
            setListening(false);
          }
        } else {
          listeningRef.current = false;
          setListening(false);
        }
        isManuallyStopped.current = false;
      };

      recognition.onerror = (event) => {
        if (event.error !== "no-speech") {
          console.error("Speech recognition error:", event.error);
        }
      };

      recognitionRef.current = recognition;
    }

    if (!listeningRef.current) {
      try {
        listeningRef.current = true;
        setListening(true);
        isManuallyStopped.current = false;
        fullTranscriptRef.current = "";
        recognitionRef.current.start();
      } catch (err) {
        console.error("Could not start speech recognition:", err);
        listeningRef.current = false;
        setListening(false);
      }
    } else {
      isManuallyStopped.current = true;
      listeningRef.current = false;
      setListening(false);
      recognitionRef.current.stop();
    }
  };

  return (
    <div className="h-[100vh] bg-gradient-to-r from-[#0b0f14] via-[#0b0f14] to-[#0a0e14] p-4 flex flex-col md:flex-row gap-4">
      {isAnalyzing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center z-50">
          <LoaderCircle size={48} className="animate-spin text-white" />
          <p className="text-white text-lg mt-4">
            Analyzing your performance, please wait...
          </p>
        </div>
      )}

      <div className="flex-1 bg-[#111827] flex flex-col shadow-lg shadow-blue-700/70 backdrop-blur-md rounded-xl">
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`max-w-xs p-3 rounded-lg break-words ${
                msg.sender === "me"
                  ? "ml-auto bg-blue-500 text-white shadow-lg shadow-blue-700/70 backdrop-blur-md"
                  : "bg-gray-200 text-gray-900 shadow-md shadow-white backdrop-blur-sm"
              }`}
            >
              <p className="text-xs font-semibold mb-1">
                {msg.sender === "me" ? "User" : "AI Agent"}
              </p>
              {msg.text.split("\n").map((line, i) => (
                <p key={i} className="break-words">
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
        <div className="p-3 border-t flex gap-2 items-center">
          <input
            type="text"
            placeholder="Write your message or use mic..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isSpeaking && input.trim()) {
                sendMessage();
              }
            }}
            className="flex-1 text-white border border-amber-50 rounded-lg p-2 focus:outline-none"
            disabled={isSpeaking}
          />
          <button
            type="button"
            onClick={startListening}
            className={`px-3 py-2 rounded-full transition-colors ${
              listening ? "bg-red-500 text-white" : "bg-gray-300"
            }`}
            title="Click to speak"
            disabled={isSpeaking}
          >
            {listening ? <Mic size={24} /> : <MicOff size={24} />}
          </button>
          <button
            type="button"
            onClick={sendMessage}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
            disabled={isSpeaking || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>

      <div className="w-full md:w-1/4 bg-gray-300 rounded-xl shadow-lg p-4 flex flex-col items-center gap-4">
        <div className="w-full flex justify-between items-center">
          <div className="text-lg font-bold text-gray-900">
            Time Left:{" "}
            <span className="ml-2 text-blue-600">
              <span className="text-red-600">{m}</span>:{s}
            </span>
            {isSpeaking && (
              <div className="mt-2 flex items-center space-x-2 text-blue-600 bg-gray-300 p-2 rounded-md shadow-md w-fit">
                <Volume2 size={20} className="animate-pulse" />
                <span>AI is speaking..</span>
              </div>
            )}
          </div>

          <div
            className="flex items-center gap-2 text-yellow-600"
            title={`${warnings} out of ${MAX_WARNINGS} warnings used`}
          >
            <ShieldAlert size={20} />
            <span className="font-semibold">
              {warnings}/{MAX_WARNINGS}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 w-full items-center mt-20">
          <video
            ref={userVideoRef}
            autoPlay
            playsInline
            muted
            className="w-76 h-54 object-cover rounded-lg border"
          />
          <video
            src={Interviewpanel}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="w-76 h-54 object-cover rounded-lg border"
          />
        </div>

        <button
          type="button"
          onClick={handleLeave}
          className="flex items-center bg-[#bd0e0e] hover:bg-[#b84343] text-white px-3 py-1 rounded-md disabled:opacity-50"
          disabled={isAnalyzing}
        >
          {isAnalyzing ? "Analyzing..." : "Submit & Leave"}
        </button>
      </div>
    </div>
  );
}
