import dotenv from "dotenv";
import axios from "axios";

dotenv.config();

const docs = [
  { content: "Vitamin C helps boost the immune system.", source: "doc1.pdf" },
  { content: "Exercise improves cardiovascular health.", source: "doc2.pdf" },
  { content: "Sleep is essential for memory retention.", source: "doc3.pdf" },
];

const HUGGINGFACE_API = process.env.HUGGINGFACE_API;
const WEAVIATE_URL = process.env.WEAVIATE_URL;

async function ingest() {
  for (let doc of docs) {
    const embedRes = await axios.post(
      "https://api-inference.huggingface.co/embeddings/sentence-transformers/all-MiniLM-L6-v2",
      { inputs: doc.content },
      {
        headers: { Authorization: `Bearer ${HUGGINGFACE_API}` },
      }
    );

    const [vector] = embedRes.data;

    await axios.post(`${WEAVIATE_URL}/v1/objects`, {
      class: "Document",
      properties: {
        content: doc.content,
        source: doc.source,
      },
      vector,
    });

    console.log(`✅ Uploaded: ${doc.source}`);
  }
}

ingest().catch(console.error);
