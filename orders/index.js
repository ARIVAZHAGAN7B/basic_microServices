const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ service: "orders", status: "ok" });
});

app.listen(3000, () => console.log("Orders service running"));
