/**
 * auth.js - Authentication logic using localStorage
 * Handles login, register, and password validation
 */

document.addEventListener('DOMContentLoaded', function () {

  // Initialize default doctor account if not exists
  initializeDefaultUsers();

  // --- Login Form ---
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  // --- Register Form ---
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);

    // Real-time password confirmation check
    const confirmPassword = document.getElementById('confirmPassword');
    if (confirmPassword) {
      confirmPassword.addEventListener('input', validatePasswordMatch);
    }
  }
});

/**
 * Create default doctor account for demo purposes
 */
function initializeDefaultUsers() {
  let users = JSON.parse(localStorage.getItem('hmsUsers')) || [];

  const doctorExists = users.some(function (u) {
    return u.email === 'doctor@hospital.com';
  });

  if (!doctorExists) {
    users.push({
      id: 'DOC001',
      fullName: 'Dr. Sarah Mitchell',
      email: 'doctor@hospital.com',
      phone: '+1 (555) 987-6543',
      gender: 'female',
      password: 'doctor123',
      role: 'doctor',
      department: 'Cardiology'
    });
    localStorage.setItem('hmsUsers', JSON.stringify(users));
  }
}

/**
 * Get all registered users from localStorage
 */
function getUsers() {
  return JSON.parse(localStorage.getItem('hmsUsers')) || [];
}

/**
 * Save users array to localStorage
 */
function saveUsers(users) {
  localStorage.setItem('hmsUsers', JSON.stringify(users));
}

/**
 * Show error message under a form field
 */
function showError(fieldId, message) {
  const errorEl = document.getElementById(fieldId + 'Error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('show');
  }
}

/**
 * Clear all error messages in a form
 */
function clearErrors(form) {
  const errors = form.querySelectorAll('.error-msg');
  errors.forEach(function (el) {
    el.classList.remove('show');
    el.textContent = '';
  });
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Handle login form submission
 */
function handleLogin(e) {
  e.preventDefault();
  const form = e.target;
  clearErrors(form);

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  let isValid = true;

  if (!email) {
    showError('email', 'Email is required');
    isValid = false;
  } else if (!isValidEmail(email)) {
    showError('email', 'Please enter a valid email address');
    isValid = false;
  }

  if (!password) {
    showError('password', 'Password is required');
    isValid = false;
  } else if (password.length < 6) {
    showError('password', 'Password must be at least 6 characters');
    isValid = false;
  }

  if (!isValid) return;

  const users = getUsers();
  const user = users.find(function (u) {
    return u.email === email && u.password === password;
  });

  if (!user) {
    showError('email', 'Invalid email or password');
    return;
  }

  // Save session (without password)
  const sessionUser = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    gender: user.gender,
    role: user.role,
    department: user.department || ''
  };

  localStorage.setItem('currentUser', JSON.stringify(sessionUser));

  // Remember me
  const rememberMe = document.getElementById('rememberMe');
  if (rememberMe && rememberMe.checked) {
    localStorage.setItem('rememberedEmail', email);
  } else {
    localStorage.removeItem('rememberedEmail');
  }

  // Redirect based on role
  if (user.role === 'doctor') {
    window.location.href = 'doctor-dashboard.html';
  } else {
    window.location.href = 'patient-dashboard.html';
  }
}

/**
 * Handle register form submission
 */
function handleRegister(e) {
  e.preventDefault();
  const form = e.target;
  clearErrors(form);

  const fullName = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const gender = document.getElementById('gender').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  let isValid = true;

  if (!fullName) {
    showError('fullName', 'Full name is required');
    isValid = false;
  } else if (fullName.length < 3) {
    showError('fullName', 'Name must be at least 3 characters');
    isValid = false;
  }

  if (!email) {
    showError('email', 'Email is required');
    isValid = false;
  } else if (!isValidEmail(email)) {
    showError('email', 'Please enter a valid email address');
    isValid = false;
  }

  if (!phone) {
    showError('phone', 'Phone number is required');
    isValid = false;
  } else if (!/^[+]?[\d\s()-]{10,15}$/.test(phone)) {
    showError('phone', 'Please enter a valid phone number');
    isValid = false;
  }

  if (!gender) {
    showError('gender', 'Please select your gender');
    isValid = false;
  }

  if (!password) {
    showError('password', 'Password is required');
    isValid = false;
  } else if (password.length < 6) {
    showError('password', 'Password must be at least 6 characters');
    isValid = false;
  }

  if (!confirmPassword) {
    showError('confirmPassword', 'Please confirm your password');
    isValid = false;
  } else if (password !== confirmPassword) {
    showError('confirmPassword', 'Passwords do not match');
    isValid = false;
  }

  if (!isValid) return;

  const users = getUsers();
  const emailExists = users.some(function (u) {
    return u.email === email;
  });

  if (emailExists) {
    showError('email', 'An account with this email already exists');
    return;
  }

  const newUser = {
    id: 'PAT' + Date.now(),
    fullName: fullName,
    email: email,
    phone: phone,
    gender: gender,
    password: password,
    role: 'patient'
  };

  users.push(newUser);
  saveUsers(users);

  // Show success and redirect
  const successMsg = document.getElementById('registerSuccess');
  if (successMsg) {
    successMsg.textContent = 'Registration successful! Redirecting to login...';
    successMsg.classList.add('show');
  }

  setTimeout(function () {
    window.location.href = 'login.html';
  }, 2000);
}

/**
 * Real-time password match validation
 */
function validatePasswordMatch() {
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const errorEl = document.getElementById('confirmPasswordError');

  if (confirmPassword && password !== confirmPassword) {
    errorEl.textContent = 'Passwords do not match';
    errorEl.classList.add('show');
  } else {
    errorEl.classList.remove('show');
    errorEl.textContent = '';
  }
}

// Pre-fill remembered email on login page
document.addEventListener('DOMContentLoaded', function () {
  const remembered = localStorage.getItem('rememberedEmail');
  const emailInput = document.getElementById('email');
  const rememberCheckbox = document.getElementById('rememberMe');

  if (remembered && emailInput) {
    emailInput.value = remembered;
    if (rememberCheckbox) rememberCheckbox.checked = true;
  }
});
