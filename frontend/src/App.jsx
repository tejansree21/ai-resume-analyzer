import { useState } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const handleSubmit = async () => {
    if (!file) {
      setError("Please upload your resume (PDF).");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Please paste the job description.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("job_description", jobDescription);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/analyze",
        formData,
        { timeout: 120000 }
      );
      setResult(response.data);
      setActiveTab("overview");
    } catch (err) {
      setError("Analysis failed. Is the backend running?");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#22c55e";
    if (score >= 60) return "#f59e0b";
    if (score >= 40) return "#f97316";
    return "#ef4444";
  };

  const getRatingColor = (rating) => {
    if (rating === "strong") return "#22c55e";
    if (rating === "adequate") return "#f59e0b";
    return "#ef4444";
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "skills", label: "Skills Match" },
    { id: "sections", label: "Section Feedback" },
    { id: "rewrites", label: "Rewrite Suggestions" },
  ];

  return (
    <div style={{
      maxWidth: 900,
      margin: "0 auto",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      color: "#1a1a1a",
      backgroundColor: "#ffffff",
      minHeight: "100vh"
    }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: "bold", fontSize: 16
          }}>RA</div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "#1a1a1a" }}>
            AI Resume Analyzer
          </h1>
        </div>
        <p style={{ color: "#666", margin: 0, fontSize: 15 }}>
          Upload your resume + paste a job description → get an ATS score, skills gap analysis, and rewrite suggestions.
        </p>
      </div>

      {/* Input Section */}
      <div style={{
        background: "#f8f9fa",
        border: "2px dashed #dee2e6",
        borderRadius: 12,
        padding: 24,
        marginBottom: 20
      }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: "#1a1a1a" }}>
            Upload Resume (PDF)
          </label>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ fontSize: 14 }}
          />
          {file && (
            <span style={{ marginLeft: 12, color: "#22c55e", fontSize: 13 }}>
              ✓ {file.name}
            </span>
          )}
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600, fontSize: 14, color: "#1a1a1a" }}>
            Job Description
          </label>
          <textarea
            placeholder="Paste the full job description here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={6}
            style={{
              width: "100%",
              padding: 12,
              fontSize: 14,
              borderRadius: 8,
              border: "1px solid #dee2e6",
              resize: "vertical",
              boxSizing: "border-box",
              color: "#1a1a1a",
              backgroundColor: "#ffffff"
            }}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: "12px 32px",
            fontSize: 15,
            fontWeight: 600,
            color: "#fff",
            background: loading
              ? "#999"
              : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
            border: "none",
            borderRadius: 8,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Analyzing..." : "Analyze Resume"}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{
          background: "#f0f0ff",
          border: "1px solid #d0d0ff",
          borderRadius: 8,
          padding: 16,
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 12
        }}>
          <div style={{
            width: 20, height: 20,
            border: "3px solid #ddd",
            borderTop: "3px solid #6366f1",
            borderRadius: "50%",
            animation: "spin 1s linear infinite"
          }} />
          <span style={{ color: "#444", fontSize: 14 }}>
            Extracting text and analyzing against job description...
          </span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background: "#fff5f5",
          border: "1px solid #fcc",
          borderRadius: 8,
          padding: 12,
          marginBottom: 20,
          color: "#c00",
          fontSize: 14
        }}>
          {error}
        </div>
      )}

      {/* Results */}
      {result && !result.error && (
        <div>
          {/* Score Card */}
          <div style={{
            display: "flex",
            gap: 16,
            marginBottom: 20,
            flexWrap: "wrap"
          }}>
            {/* Overall Score */}
            <div style={{
              flex: "1 1 200px",
              background: "#f8f9fa",
              borderRadius: 12,
              padding: 20,
              textAlign: "center",
              border: `2px solid ${getScoreColor(result.overall_score)}`
            }}>
              <div style={{
                fontSize: 48,
                fontWeight: 800,
                color: getScoreColor(result.overall_score)
              }}>
                {result.overall_score}
              </div>
              <div style={{ fontSize: 14, color: "#666", fontWeight: 600 }}>
                Overall Match Score
              </div>
            </div>

            {/* Breakdown */}
            {result.score_breakdown && (
              <div style={{
                flex: "2 1 300px",
                background: "#f8f9fa",
                borderRadius: 12,
                padding: 20
              }}>
                {Object.entries(result.score_breakdown).map(([key, value]) => (
                  <div key={key} style={{ marginBottom: 10 }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 13,
                      marginBottom: 4,
                      color: "#1a1a1a"
                    }}>
                      <span>{key.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}</span>
                      <span style={{ fontWeight: 600, color: getScoreColor(value) }}>{value}%</span>
                    </div>
                    <div style={{
                      height: 8,
                      background: "#e5e7eb",
                      borderRadius: 4,
                      overflow: "hidden"
                    }}>
                      <div style={{
                        width: `${value}%`,
                        height: "100%",
                        background: getScoreColor(value),
                        borderRadius: 4,
                        transition: "width 0.5s ease"
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Summary */}
          {result.summary && (
            <div style={{
              background: "#f0f0ff",
              padding: 16,
              borderRadius: 8,
              marginBottom: 20,
              fontSize: 14,
              lineHeight: 1.6,
              color: "#1a1a1a",
              borderLeft: "4px solid #6366f1"
            }}>
              {result.summary}
            </div>
          )}

          {/* Tabs */}
          <div style={{
            display: "flex",
            gap: 4,
            borderBottom: "2px solid #eee"
          }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: "10px 18px",
                  background: "none",
                  color: activeTab === tab.id ? "#6366f1" : "#888",
                  border: "none",
                  borderBottom: activeTab === tab.id ? "2px solid #6366f1" : "2px solid transparent",
                  cursor: "pointer",
                  fontWeight: activeTab === tab.id ? 600 : 400,
                  fontSize: 14,
                  marginBottom: -2
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div style={{
            padding: 20,
            border: "1px solid #eee",
            borderTop: "none",
            borderRadius: "0 0 8px 8px",
            minHeight: 200,
            backgroundColor: "#ffffff"
          }}>
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div>
                {result.experience_analysis && (
                  <div style={{ marginBottom: 20 }}>
                    <h3 style={{ fontSize: 16, marginBottom: 8, color: "#1a1a1a" }}>Experience Analysis</h3>
                    <p style={{ fontSize: 14, lineHeight: 1.7, color: "#444" }}>
                      {result.experience_analysis}
                    </p>
                  </div>
                )}

                {result.top_recommendations && (
                  <div>
                    <h3 style={{ fontSize: 16, marginBottom: 8, color: "#1a1a1a" }}>Top Recommendations</h3>
                    {result.top_recommendations.map((rec, i) => (
                      <div key={i} style={{
                        padding: 10,
                        marginBottom: 6,
                        background: "#f8f9fa",
                        borderRadius: 6,
                        fontSize: 14,
                        color: "#444",
                        borderLeft: "3px solid #6366f1"
                      }}>
                        {rec}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Skills Tab */}
            {activeTab === "skills" && (
              <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 250px" }}>
                  <h3 style={{ fontSize: 16, marginBottom: 12, color: "#22c55e" }}>
                    ✓ Matched Skills ({result.matched_skills?.length || 0})
                  </h3>
                  {result.matched_skills?.map((skill, i) => (
                    <span key={i} style={{
                      display: "inline-block",
                      padding: "4px 12px",
                      margin: "0 6px 6px 0",
                      background: "#dcfce7",
                      color: "#166534",
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 500
                    }}>
                      {skill}
                    </span>
                  ))}

                  {result.matched_keywords && result.matched_keywords.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <h4 style={{ fontSize: 14, marginBottom: 8, color: "#22c55e" }}>
                        ✓ Matched Keywords
                      </h4>
                      {result.matched_keywords.map((kw, i) => (
                        <span key={i} style={{
                          display: "inline-block",
                          padding: "4px 10px",
                          margin: "0 6px 6px 0",
                          background: "#f0fdf4",
                          color: "#166534",
                          borderRadius: 20,
                          fontSize: 12,
                          border: "1px solid #bbf7d0"
                        }}>
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ flex: "1 1 250px" }}>
                  <h3 style={{ fontSize: 16, marginBottom: 12, color: "#ef4444" }}>
                    ✗ Missing Skills ({result.missing_skills?.length || 0})
                  </h3>
                  {result.missing_skills?.map((skill, i) => (
                    <span key={i} style={{
                      display: "inline-block",
                      padding: "4px 12px",
                      margin: "0 6px 6px 0",
                      background: "#fef2f2",
                      color: "#991b1b",
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 500
                    }}>
                      {skill}
                    </span>
                  ))}

                  {result.missing_keywords && result.missing_keywords.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <h4 style={{ fontSize: 14, marginBottom: 8, color: "#ef4444" }}>
                        ✗ Missing Keywords
                      </h4>
                      {result.missing_keywords.map((kw, i) => (
                        <span key={i} style={{
                          display: "inline-block",
                          padding: "4px 10px",
                          margin: "0 6px 6px 0",
                          background: "#fff5f5",
                          color: "#991b1b",
                          borderRadius: 20,
                          fontSize: 12,
                          border: "1px solid #fecaca"
                        }}>
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Section Feedback Tab */}
            {activeTab === "sections" && (
              <div>
                {result.section_feedback?.map((section, i) => (
                  <div key={i} style={{
                    padding: 16,
                    marginBottom: 12,
                    background: "#f8f9fa",
                    borderRadius: 8,
                    borderLeft: `4px solid ${getRatingColor(section.rating)}`
                  }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8
                    }}>
                      <h4 style={{ margin: 0, fontSize: 15, color: "#1a1a1a" }}>
                        {section.section}
                      </h4>
                      <span style={{
                        padding: "2px 10px",
                        borderRadius: 12,
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#fff",
                        background: getRatingColor(section.rating)
                      }}>
                        {section.rating}
                      </span>
                    </div>
                    <p style={{ fontSize: 13, color: "#555", marginBottom: 6, lineHeight: 1.5 }}>
                      {section.feedback}
                    </p>
                    {section.suggestion && (
                      <p style={{
                        fontSize: 13,
                        color: "#6366f1",
                        margin: 0,
                        fontStyle: "italic",
                        lineHeight: 1.5
                      }}>
                        Suggestion: {section.suggestion}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Rewrite Suggestions Tab */}
            {activeTab === "rewrites" && (
              <div>
                {result.rewrite_suggestions?.map((rewrite, i) => (
                  <div key={i} style={{
                    padding: 16,
                    marginBottom: 16,
                    background: "#f8f9fa",
                    borderRadius: 8
                  }}>
                    <div style={{ marginBottom: 10 }}>
                      <div style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#ef4444",
                        marginBottom: 4
                      }}>
                        ORIGINAL
                      </div>
                      <div style={{
                        fontSize: 13,
                        color: "#666",
                        padding: 10,
                        background: "#fef2f2",
                        borderRadius: 6,
                        lineHeight: 1.5
                      }}>
                        {rewrite.original}
                      </div>
                    </div>

                    <div style={{ marginBottom: 10 }}>
                      <div style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#22c55e",
                        marginBottom: 4
                      }}>
                        IMPROVED
                      </div>
                      <div style={{
                        fontSize: 13,
                        color: "#1a1a1a",
                        padding: 10,
                        background: "#f0fdf4",
                        borderRadius: 6,
                        lineHeight: 1.5
                      }}>
                        {rewrite.improved}
                      </div>
                    </div>

                    <div style={{
                      fontSize: 12,
                      color: "#6366f1",
                      fontStyle: "italic"
                    }}>
                      Why: {rewrite.reason}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{
        marginTop: 40,
        paddingTop: 20,
        borderTop: "1px solid #eee",
        color: "#999",
        fontSize: 12,
        textAlign: "center"
      }}>
        Powered by Groq (Llama 3.3 70B) • Built by Tejan
      </div>
    </div>
  );
}

export default App;