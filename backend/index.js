import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const WEAVIATE_URL = process.env.WEAVIATE_URL;
const HUGGINGFACE_API = process.env.HUGGINGFACE_API;

// 🔍 Query Endpoint
app.post("/query", async (req, res) => {
  const { query } = req.body;

  try {
    const embedRes = await axios.post(
      "https://api-inference.huggingface.co/embeddings/sentence-transformers/all-MiniLM-L6-v2",
      { inputs: query },
      {
        headers: { Authorization: `Bearer ${HUGGINGFACE_API}` },
      }
    );

    const [embedding] = embedRes.data;

    const searchRes = await axios.post(`${WEAVIATE_URL}/v1/graphql`, {
      query: `
        {
          Get {
            Document(
              nearVector: {
                vector: [${embedding}],
                certainty: 0.75
              },
              limit: 3
            ) {
              content
              source
            }
          }
        }
      `,
    });

    const docs = searchRes.data.data.Get.Document;
    const answer = docs.map((doc) => doc.content).join(" ");
    res.json({ answer, sources: docs });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Query failed" });
  }
});

app.listen(8080, () => {
  console.log("✅ Backend running at http://localhost:8080");
});
