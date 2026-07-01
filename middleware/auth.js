const jwt = require("jsonwebtoken");

// this checks if the request has a valid token before letting it
// access protected routes (basically login check on every request)
function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token, access denied" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id; // saving user id so controllers can use it
    next();
  } catch (err) {
    console.log(err);
    res.status(401).json({ message: "Token invalid or expired" });
  }
}

module.exports = protect;
