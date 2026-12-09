const express = require("express");
const server = express();

server.use(require("./api/login.js"));
server.use(require("./api/signup.js"));
server.use(require("./api/passwords.js"));

server.listen(3000, () => {
  console.log("Local API server running at http://localhost:3000");
});