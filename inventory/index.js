const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ service: "inventory", status: "ok" });
});

app.listen(3000, () => console.log("Inventory service running"));
