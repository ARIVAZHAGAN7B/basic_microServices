const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ service: "payments", status: "ok" });
});

app.listen(3000, () => console.log("Payments service running"));
