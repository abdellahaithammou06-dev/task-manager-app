const API_URL = "/api/auth";
const USERS_API = "/api/users";
const TASKS_API = "/api/tasks";
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (!token) {
  window.location.href = "/login";
}

const profileForm = document.querySelector("#profile-form");
const nameInput = document.querySelector("#profile-name");
const emailInput = document.querySelector("#profile-email-input");
const currentPasswordInput = document.querySelector("#current-password");
const newPasswordInput = document.querySelector("#new-password");
const message = document.querySelector("#message");
const profileTitle = document.querySelector("#profile-title");
const profileEmail = document.querySelector("#profile-email");
const profileAvatar = document.querySelector("#profile-avatar");
const avatarEditBtn = document.querySelector("#avatar-edit-btn");
const avatarInput = document.querySelector("#avatar-input");
const avatarMessage = document.querySelector("#avatar-message");

const setMessage = (el, text, type = "") => {
  el.textContent = text;
  el.className = `message ${type}`.trim();
};

const setAvatarImage = (avatarEl, url) => {
  if (!avatarEl) return;
  if (url) {
    avatarEl.style.background = "none";
    avatarEl.style.backgroundImage = `url(${url})`;
    avatarEl.style.backgroundSize = "cover";
    avatarEl.style.backgroundPosition = "center";
    avatarEl.textContent = "";
  } else {
    avatarEl.style.backgroundImage = "none";
    avatarEl.textContent = "?";
  }
};

const initUserAvatar = (userData) => {
  if (!profileAvatar || !userData) return;
  if (userData.avatar_url) {
    setAvatarImage(profileAvatar, userData.avatar_url);
    return;
  }
  const initials = userData.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  const palette = ["#28715c","#b53b3b","#3467b5","#c97f2c","#7b4fa2","#2d7d8a","#c0395a","#3a8c6a"];
  const hash = userData.name.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
  profileAvatar.style.backgroundImage = "none";
  profileAvatar.style.background = palette[hash % palette.length];
  profileAvatar.textContent = initials || "?";
};

const initNavAvatar = (userData) => {
  const avatar = document.querySelector("#user-avatar");
  const nameEl = document.querySelector("#avatar-name");
  if (!avatar || !userData) return;

  if (userData.avatar_url) {
    setAvatarImage(avatar, userData.avatar_url);
    avatar.style.borderRadius = "50%";
  } else {
    avatar.style.backgroundImage = "none";
    const initials = userData.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");
    const palette = ["#28715c","#b53b3b","#3467b5","#c97f2c","#7b4fa2","#2d7d8a","#c0395a","#3a8c6a"];
    const hash = userData.name.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
    avatar.style.background = palette[hash % palette.length];
    avatar.textContent = initials || "?";
  }
  if (nameEl) nameEl.textContent = userData.name;
};

const setDropdownAvatar = (userData) => {
  const el = document.querySelector("#dropdown-avatar");
  if (!el || !userData) return;
  if (userData.avatar_url) {
    el.style.backgroundImage = `url(${userData.avatar_url})`;
    el.style.backgroundSize = "cover";
    el.style.backgroundPosition = "center";
    el.textContent = "";
  } else {
    el.style.backgroundImage = "none";
    const initials = userData.name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    const palette = ["#28715c","#b53b3b","#3467b5","#c97f2c","#7b4fa2","#2d7d8a","#c0395a","#3a8c6a"];
    const hash = userData.name.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
    el.style.background = `linear-gradient(135deg, ${palette[hash % palette.length]}, ${palette[(hash + 3) % palette.length]})`;
    el.textContent = initials || "?";
  }
};

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login";
};

if (user) {
  initNavAvatar(user);
  setDropdownAvatar(user);
  const dn = document.querySelector("#dropdown-name");
  const de = document.querySelector("#dropdown-email");
  if (dn) dn.textContent = user.name;
  if (de) de.textContent = user.email;
}

const userBtn = document.querySelector("#user-btn");
const dropdown = document.querySelector("#user-dropdown");
if (userBtn && dropdown) {
  const closeUserMenu = () => {
    dropdown.classList.remove("open");
    userBtn.setAttribute("aria-expanded", "false");
  };
  userBtn.setAttribute("aria-expanded", "false");
  userBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = dropdown.classList.toggle("open");
    userBtn.setAttribute("aria-expanded", String(isOpen));
  });
  document.addEventListener("click", closeUserMenu, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeUserMenu();
  });
}

const dl = document.querySelector("#dropdown-logout");
if (dl) dl.addEventListener("click", logout);

const loadProfile = async () => {
  try {
    const response = await fetch(`${API_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
      return;
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Erreur lors du chargement du profil");
    }

    const data = await response.json();
    const u = data.user;

    profileTitle.textContent = u.name;
    profileEmail.textContent = u.email;
    nameInput.value = u.name;
    emailInput.value = u.email;
    initUserAvatar(u);

    localStorage.setItem("user", JSON.stringify(u));
  } catch (error) {
    setMessage(message, error.message, "error");
  }
};

const loadStats = async () => {
  try {
    const response = await fetch(`${TASKS_API}/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) return;

    const stats = await response.json();
    document.querySelector("#stat-total").textContent = stats.total || 0;
    document.querySelector("#stat-completed").textContent = stats.completed || 0;
    document.querySelector("#stat-pending").textContent = stats.pending || 0;
    document.querySelector("#stat-overdue").textContent = stats.overdue || 0;
  } catch {
  }
};

avatarEditBtn.addEventListener("click", () => {
  avatarInput.click();
});

avatarInput.addEventListener("change", async () => {
  const file = avatarInput.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    setMessage(avatarMessage, "Fichier trop volumineux (2 Mo max)", "error");
    avatarInput.value = "";
    return;
  }

  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    setMessage(avatarMessage, "Format invalide. Utilisez JPG, PNG ou WebP.", "error");
    avatarInput.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    setAvatarImage(profileAvatar, e.target.result);
  };
  reader.readAsDataURL(file);

  const formData = new FormData();
  formData.append("avatar", file);

  try {
    setMessage(avatarMessage, "Upload en cours...");
    const response = await fetch(`${USERS_API}/me/avatar`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(avatarMessage, data.error || "Erreur lors de l'upload", "error");
      loadProfile();
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
    currentUser.avatar_url = data.avatar_url;
    localStorage.setItem("user", JSON.stringify(currentUser));

    setAvatarImage(profileAvatar, data.avatar_url);
    initNavAvatar(currentUser);
    setDropdownAvatar(currentUser);
    setMessage(avatarMessage, "Photo mise a jour", "success");
  } catch (error) {
    setMessage(avatarMessage, error.message, "error");
    loadProfile();
  }

  avatarInput.value = "";
});

profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMessage(message, "Enregistrement...");

  const body = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    currentPassword: currentPasswordInput.value,
    newPassword: newPasswordInput.value,
  };

  if (!body.name || body.name.length < 2) {
    setMessage(message, "Le nom doit contenir au moins 2 caracteres", "error");
    return;
  }

  if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    setMessage(message, "Email invalide", "error");
    return;
  }

  if (body.newPassword && body.newPassword.length < 6) {
    setMessage(message, "Le nouveau mot de passe doit contenir au moins 6 caracteres", "error");
    return;
  }

  if (body.newPassword && !body.currentPassword) {
    setMessage(message, "Le mot de passe actuel est obligatoire pour changer le mot de passe", "error");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/me`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(message, data.error || "Erreur lors de la mise a jour", "error");
      return;
    }

    localStorage.setItem("user", JSON.stringify(data.user));
    if (data.token) localStorage.setItem("token", data.token);

    currentPasswordInput.value = "";
    newPasswordInput.value = "";

    profileTitle.textContent = data.user.name;
    profileEmail.textContent = data.user.email;
    initUserAvatar(data.user);
    initNavAvatar(data.user);
    setDropdownAvatar(data.user);

    const dn = document.querySelector("#dropdown-name");
    const de = document.querySelector("#dropdown-email");
    if (dn) dn.textContent = data.user.name;
    if (de) de.textContent = data.user.email;

    setMessage(message, "Profil mis a jour avec succes", "success");
  } catch (error) {
    setMessage(message, error.message, "error");
  }
});

loadProfile();
loadStats();
