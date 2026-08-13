const express = require('express');
const app = express();
app.get('*all', (req, res) => {
  res.send("matched *all");
});
app.use((req, res) => {
  res.status(404).send("Not Found fallback");
});
app.listen(3001, () => console.log('started'));
