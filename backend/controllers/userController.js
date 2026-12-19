const path = require("path");
const fs = require("fs");
const multer = require("multer");
const User = require("../models/userModel");

const AVATARS_DIR = path.join(__dirname, "..", "..", "uploads", "avatars");
fs.mkdirSync(AVATARS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, AVATARS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${req.user.id}-${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [".jpg", ".jpeg", ".png", ".webp"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Format invalide. Utilisez JPG, PNG ou WebP."));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
}).single("avatar");

const uploadAvatar = (req, res) => {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ error: "Fichier trop volumineux (2 Mo max)" });
        }
        return res.status(400).json({ error: err.message });
      }
      return res.status(400).json({ error: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Aucun fichier envoye" });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    User.findById(req.user.id, (findErr, users) => {
      if (findErr) return res.status(500).json({ error: findErr.message });

      const old = users[0] && users[0].avatar_url;
      if (old && old.startsWith("/uploads/avatars/")) {
        const oldPath = path.join(AVATARS_DIR, path.basename(old));
        fs.unlink(oldPath, () => {});
      }

      User.updateAvatarUrl(req.user.id, avatarUrl, (updateErr) => {
        if (updateErr) return res.status(500).json({ error: updateErr.message });
        res.json({ avatar_url: avatarUrl });
      });
    });
  });
};

module.exports = { uploadAvatar };
