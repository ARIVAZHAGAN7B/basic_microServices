const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ service: "notifications", status: "ok" });
});

app.listen(3000, () => console.log("Notifications service running"));
