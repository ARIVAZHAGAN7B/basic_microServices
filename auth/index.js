const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ service: "auth", status: "ok" });
});

app.listen(3000, () => console.log("Auth service running"));
