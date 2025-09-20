import React, { useState, useEffect } from "react";
import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";
import "./ImageAnalyzer.css";

const ai = new GoogleGenAI({
  apiKey: "AIzaSyAiGXFg2SQPjLMpVq3xLKuvw7XcrzZ2xmg",
});

const ImageAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.body.className = darkMode ? "dark" : "light";
  }, [darkMode]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const analyzeImage = async () => {
    if (!file) return;
    setResult("");
    setLoading(true);

    try {
      const image = await ai.files.upload({ file });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          createUserContent([
            "Tell me about this instrument",
            createPartFromUri(image.uri, image.mimeType),
          ]),
        ],
        generationConfig: { temperature: 1.8 },
      });

      setResult(response.text);
    } catch (error) {
      console.error(error);
      setResult("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const formatResult = (text) => {
    if (!text) return [];
    return text
      .split(/\n+/)
      .map((line) => line.replace(/^\d+[\).\s-]*/, "").trim())
      .filter((line) => line.length > 0);
  };

  return (
    <div className="page-container">
      {/* Dark Mode Toggle */}
      <button className="mode-toggle" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      {/* Waves Background */}
      <div className="waves">
        <div className="wave"></div>
        <div className="wave"></div>
        <div className="wave"></div>
      </div>

      {/* Main Content */}
      <div className="analyzer-container">
        <h2>🎵 AI Image Analyzer</h2>
        <input type="file" className="file-input" onChange={handleFileChange} />
        <button
          className="analyze-btn"
          onClick={analyzeImage}
          disabled={loading}
        >
          {loading ? "Analyzing..." : "Analyze"}
        </button>

        {loading && (
          <div className="loading-area">
            <div className="loading-spinner"></div>
            <p className="thinking-text">🤖 AI is thinking...</p>

            {/* Floating AI Thinking icons */}
            <div className="floating-icons">
              <span>💡</span>
              <span>📊</span>
              <span>🧠</span>
              <span>⚡</span>
            </div>
          </div>
        )}

        {result && (
          <div className="result-box">
            <h3>Result:</h3>
            <ul>
              {formatResult(result).map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageAnalyzer;
