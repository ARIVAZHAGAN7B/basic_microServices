const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ service: "users", status: "ok" });
});

app.listen(3000, () => console.log("Users service running"));
