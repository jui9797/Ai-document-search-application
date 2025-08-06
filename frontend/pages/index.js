import { useState } from "react";

export default function Home() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [feedback, setFeedback] = useState("");

  const handleSearch = async () => {
    setResult(null);
    const res = await fetch("http://localhost:8080/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const data = await res.json();
    setResult(data);
  };

  const handleFeedback = (type) => {
    setFeedback(
      type === "yes"
        ? "✅ Thank you for the feedback!"
        : "❌ Sorry to hear that."
    );
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>📚 AI Document Search</h1>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Ask something..."
        style={{ padding: 10, width: 300 }}
      />
      <button onClick={handleSearch} style={{ marginLeft: 10 }}>
        Search
      </button>

      {result && (
        <>
          <h3>🔎 Answer:</h3>
          <p>{result.answer}</p>
          <h4>📄 Sources:</h4>
          <ul>
            {result.sources.map((s, i) => (
              <li key={i}>{s.source}</li>
            ))}
          </ul>
          <div>
            <p>Was this useful?</p>
            <button onClick={() => handleFeedback("yes")}>Yes</button>
            <button onClick={() => handleFeedback("no")}>No</button>
            <p>{feedback}</p>
          </div>
        </>
      )}
    </div>
  );
}
