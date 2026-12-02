module.exports.index = (req, res) => {
  res.render("home", {
    title: "Snail Race",
    css_page: "Home",
  });
};

module.exports.health = (req, res) => {
  res.status(200).json({ status: "ok" });
};
