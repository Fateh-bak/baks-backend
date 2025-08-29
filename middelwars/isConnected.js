const {UserController } = require("../controllers");

const isConnected = async (req, res, next)=>{
  try {
    const user = req.session?.auth?.user;
    if (user?.id) {
      const user = await UserController.getUser({ user_id: user?.id });
      if (user?.id) {
        return res.status(200).json({ user: user, success: true });
      }
      return res
        .status(404)
        .json({ message: "user not found", success: false });
    }
    return res.status(404).json({ message: "user not found", success: false });
  } catch (err) {
    next(err);
  }
}

module.exports = isConnected