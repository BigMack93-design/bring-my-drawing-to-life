const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const OpenAI = require("openai");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: "5mb" }));
app.use("/api/", rateLimit({ windowMs: 60 * 1000, limit: 20 }));

app.get("/", (_req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/app.js", (_req, res) => res.sendFile(path.join(__dirname, "app.js")));

function getClient() {
  if (!process.env.OPENAI_API_KEY) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "drawing-safety-starter" }));

app.post("/api/recognize", async (req, res) => {
  const { imageData } = req.body || {};
  if (typeof imageData !== "string" || !/^data:image\/(png|jpeg|webp);base64,/.test(imageData)) {
    return res.status(400).json({ ok: false, message: "Please send a supported drawing image." });
  }
  const client = getClient();
  if (!client) return res.status(503).json({
    ok: false, blocked: true,
    message: "Safety checking is not configured yet. Please ask a parent or guardian for help."
  });

  try {
    const moderation = await client.moderations.create({
      model: "omni-moderation-latest",
      input: [{ type: "image_url", image_url: { url: imageData } }]
    });
    const result = moderation.results && moderation.results[0];
    if (!result || result.flagged) return res.json({
      ok: false, blocked: true,
      message: "This drawing needs a grown-up to check it before we continue."
    });

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [{
        role: "user",
        content: [
          { type: "input_text", text:
            "Describe this child-created drawing in one short, neutral sentence. " +
            "Only identify a clearly visible non-human object, animal, plant, or imaginary creature. " +
            "Do not infer identity, age, emotions, intent, or sensitive traits. " +
            "If it appears to depict a person, nudity, sexual content, violence, a weapon, " +
            "or if uncertain, reply exactly REVIEW. Do not provide instructions."
          },
          { type: "input_image", image_url: imageData }
        ]
      }]
    });
    const label = (response.output_text || "").trim();
    if (!label || /^review\b/i.test(label)) return res.json({
      ok: false, blocked: true,
      message: "Let's ask a grown-up to check this drawing before we continue."
    });
    return res.json({ ok: true, label });
  } catch (error) {
    console.error("Safety/recognition request failed:", error.message);
    return res.status(503).json({
      ok: false, blocked: true,
      message: "We couldn't complete the safety check. Please try again later with a grown-up."
    });
  }
});

app.listen(PORT, () => console.log(`Drawing app server listening on port ${PORT}`));
