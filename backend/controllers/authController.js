const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");


const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ""));

const createToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, avatar_url: user.avatar_url || null },
    process.env.JWT_SECRET || "dev_secret_change_me",
    { expiresIn: "1d" }
  );
};

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Nom, email et mot de passe sont obligatoires" });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({ error: "Le nom doit contenir au moins 2 caracteres" });
    }

    if (!isEmail(email)) {
      return res.status(400).json({ error: "Email invalide" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Le mot de passe doit contenir au moins 6 caracteres" });
    }

    User.findByEmail(email, async (err, users) => {
      if (err) return res.status(500).json({ error: err.message });

      if (users.length > 0) {
        return res.status(409).json({ error: "Cet email est deja utilise" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      User.createUser({ name: name.trim(), email: email.trim(), password: hashedPassword }, (createErr, result) => {
        if (createErr) return res.status(500).json({ error: createErr.message });

        const user = { id: result.insertId, name: name.trim(), email: email.trim() };
        const token = createToken(user);
        res.status(201).json({ message: "Compte cree avec succes", user, token });
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email et mot de passe sont obligatoires" });
  }

  if (!isEmail(email)) {
    return res.status(400).json({ error: "Email invalide" });
  }

  User.findByEmail(email, async (err, users) => {
    if (err) return res.status(500).json({ error: err.message });

    if (users.length === 0) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    }

    const user = users[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: "Email ou mot de passe incorrect" });
    }

    const publicUser = { id: user.id, name: user.name, email: user.email, avatar_url: user.avatar_url || null };
    const token = createToken(publicUser);
    res.json({
      message: "Connexion reussie",
      user: publicUser,
      token,
    });
  });
};

const me = (req, res) => {
  User.findById(req.user.id, (err, users) => {
    if (err || !users.length) return res.json({ user: req.user });
    res.json({ user: users[0] });
  });
};

const updateProfile = async (req, res) => {
  try {
    const { name, email, currentPassword = "", newPassword = "" } = req.body;

    if (!name || !name.trim() || !email || !email.trim()) {
      return res.status(400).json({ error: "Nom et email sont obligatoires" });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({ error: "Le nom doit contenir au moins 2 caracteres" });
    }

    if (!isEmail(email)) {
      return res.status(400).json({ error: "Email invalide" });
    }

    User.findByEmail(email.trim(), async (findErr, users) => {
      if (findErr) return res.status(500).json({ error: findErr.message });

      if (users.some((user) => user.id !== req.user.id)) {
        return res.status(409).json({ error: "Cet email est deja utilise" });
      }

      const saveProfile = () => {
        User.findById(req.user.id, (idErr, foundUsers) => {
          const avatarUrl = (foundUsers && foundUsers[0] && foundUsers[0].avatar_url) || null;
          const updatedUser = { id: req.user.id, name: name.trim(), email: email.trim(), avatar_url: avatarUrl };
          User.updateUser(req.user.id, updatedUser, (updateErr) => {
            if (updateErr) return res.status(500).json({ error: updateErr.message });

            res.json({
              message: "Profil mis a jour",
              user: updatedUser,
              token: createToken(updatedUser),
            });
          });
        });
      };

      if (!newPassword) {
        saveProfile();
        return;
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "Le nouveau mot de passe doit contenir au moins 6 caracteres" });
      }

      if (!currentPassword) {
        return res.status(400).json({ error: "Le mot de passe actuel est obligatoire" });
      }

      User.findByEmail(req.user.email, async (currentErr, currentUsers) => {
        if (currentErr) return res.status(500).json({ error: currentErr.message });

        const currentUser = currentUsers.find((user) => user.id === req.user.id);
        if (!currentUser) {
          return res.status(404).json({ error: "Compte introuvable" });
        }

        const isValidPassword = await bcrypt.compare(currentPassword, currentUser.password);
        if (!isValidPassword) {
          return res.status(401).json({ error: "Mot de passe actuel incorrect" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        User.updatePassword(req.user.id, hashedPassword, (passwordErr) => {
          if (passwordErr) return res.status(500).json({ error: passwordErr.message });
          saveProfile();
        });
      });
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { register, login, me, updateProfile };
