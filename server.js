import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: "15mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/analyze", async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.status(503).json({ error: "ຍັງບໍ່ໄດ້ຕັ້ງຄ່າ Gemini API Key ໃນ server." });
    const { text = "", images = [] } = req.body || {};
    if (!text.trim() && !images.length) return res.status(400).json({ error: "ກະລຸນາໃສ່ຂໍ້ຄວາມ ຫຼື ເລືອກຮູບກ່ອນ." });

    const prompt = `You extract ecommerce order information from Lao/Thai/English chat screenshots or pasted conversations.
Return ONLY valid JSON with this exact shape:
{
 "customer_name":"","phone":"",
 "items":[{"name":"","color":"","size":"","quantity":1,"unit_price":null}],
 "shipping_fee":null,"discount":0,"amount_paid":null,
 "village":"","district":"","province":"","address_detail":"",
 "shipping_company":"","tracking_number":"","notes":"",
 "uncertain_fields":[]
}
Rules: Never guess missing values. Use null for unknown numeric values and empty string for unknown text. Keep original names and address spelling. Do not treat seller messages as customer data unless clearly relevant. If multiple customers appear, identify the ordering customer only; if unclear, add "customer_name" to uncertain_fields. If a price is not explicitly stated, use null.`;

    const parts = [{ text: prompt + "\n\nConversation text:\n" + text }];
    for (const img of images.slice(0, 6)) {
      if (!img.data || !img.mimeType) continue;
      parts.push({ inline_data: { mime_type: img.mimeType, data: img.data } });
    }
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(key),
      { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json", temperature: 0.1 } }) }
    );
    const payload = await response.json();
    if (!response.ok) return res.status(502).json({ error: payload?.error?.message || "AI service error" });
    const raw = payload?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
    const data = JSON.parse(raw);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: "ວິເຄາະບໍ່ສຳເລັດ: " + (err?.message || "Unknown error") });
  }
});

app.use((req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Smart Invoice AI running on http://localhost:${port}`));