const express = require("express");
const mongoose = require("mongoose");
const shortid = require("shortid");

const app = express();

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/urlShortener")
.then(() => console.log("MongoDB Connected..."))
.catch(err => console.error(err));

// Create Schema & Model
const urlSchema = new mongoose.Schema({
  full: { type: String, required: true },
  short: { type: String, required: true, unique: true },
});

const Url = mongoose.model("Url", urlSchema);

app.use(express.json());

// Route to shorten URL
app.post("/shorten", async (req, res) => {
  const { fullUrl } = req.body;
  if (!fullUrl) return res.status(400).json({ error: "URL required" });

  const shortUrl = shortid.generate();
  const newUrl = new Url({ full: fullUrl, short: shortUrl });

  await newUrl.save();
  res.json({ shortUrl: `http://localhost:5000/${shortUrl}` });
});

// Route to redirect
app.get("/:shortId", async (req, res) => {
  const url = await Url.findOne({ short: req.params.shortId });
  if (!url) return res.status(404).json({ error: "URL not found" });

  res.redirect(url.full);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
