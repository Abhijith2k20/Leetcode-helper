import { useState } from "react";

function App() {
  const [problemTitle, setProblemTitle] = useState("");
  const [hint, setHint] = useState("");
  const [loading, setLoading] = useState(false);

  const getProblemTitle = () => {
    setLoading(true);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id,
        { action: "getProblemData" },
        async (response) => {
          if (response && response.title) {
            setProblemTitle(response.title);
            await getHintFromOpenRouter(response.title);
          } else {
            setProblemTitle("Could not get problem title");
            setHint("");
            setLoading(false);
          }
        }
      );
    });
  };

  const getHintFromOpenRouter = async (title) => {
    try {
      const apiKey = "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"; 
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "tngtech/deepseek-r1t2-chimera:free",
            messages: [
              {
                role: "system",
                content:
                  "You are a helpful assistant for coding problems. Only give short hints.",
              },
              {
                role: "user",
                content: `Give a short hint for the LeetCode problem: "${title}"`,
              },
            ],
            temperature: 0.7,
            max_output_tokens: 150,
          }),
        }
      );

      const data = await response.json();
      const hintText = data?.choices?.[0]?.message?.content || "No hint returned";
      setHint(hintText);
    } catch (error) {
      console.error(error);
      setHint("Failed to get hint from OpenRouter");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container  p-3" style={{ width: "350px" }}>
      <h2 className="text-center mb-3">LeetCode Helper</h2>
      <button
        className="btn btn-primary w-100 mb-3"
        onClick={getProblemTitle}
        disabled={loading}
      >
        {loading ? "Loading..." : "Get Hint"}
      </button>

      {problemTitle && (
        <div className="card  mb-3">
          <div className=" card-body">
            <h5 className="card-title">Problem:</h5>
            <p className="card-text">{problemTitle}</p>
          </div>
        </div>
      )}

      {hint && (
        <div className="card  bg-light">
          <div className="card-body">
            <h5 className="card-title">Hint:</h5>
            <p className="card-text">{hint}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;