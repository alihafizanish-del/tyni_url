import express from "express";
import fs from "fs";
import { nanoid } from "nanoid";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

const urlsFile = "urls.json";

const readUrls = () => {
  if (!fs.existsSync(urlsFile)) return {};
  return JSON.parse(fs.readFileSync(urlsFile, "utf8"));
};

const writeUrls = (data) => {
  fs.writeFileSync(urlsFile, JSON.stringify(data, null, 2));
};

// URL validation (allow any URL including data:image)
function isValidCustomUrl(url) {
  return /^(https?:\/\/|ftp:\/\/|www\.|data:image\/[a-zA-Z]+;base64,).+/.test(url);
}

// Shorten endpoint
app.post("/shorten", (req, res) => {
  const { longUrl } = req.body;
  if (!longUrl || !isValidCustomUrl(longUrl)) {
    return res.status(400).json({ error: "Invalid URL format" });
  }

  const urls = readUrls();
  const shortId = nanoid(6);
  urls[shortId] = longUrl;
  writeUrls(urls);

  res.json({ shortUrl: `${req.protocol}://${req.get("host")}/${shortId}` });
});

// Redirect endpoint
app.get("/:id", (req, res) => {
  const urls = readUrls();
  const longUrl = urls[req.params.id];

  if (!longUrl) return res.status(404).send("URL not found");

  // اگر URL data:image ہو تو redirect نہ کریں بلکہ client side handle کرے
  if (longUrl.startsWith("data:image")) {
    // Show page with a direct link to the image
    return res.send(`
      <html>
      <body style="text-align:center; padding:50px;">
        <h2>Click below to open the image:</h2>
        <a href="${longUrl}" target="_blank">Open Image</a>
        <br/><br/>
        <img src="${longUrl}" style="max-width:80%; height:auto;"/>
      </body>
      </html>
    `);
  }

  // Otherwise, redirect for HTTP/HTTPS/FTP
  res.redirect(longUrl);
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));