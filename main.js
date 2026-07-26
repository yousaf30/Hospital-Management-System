/**
 * main.js - Shared functionality for all pages
 * Handles navbar, hamburger menu, scroll effects, and animations
 */

document.addEventListener('DOMContentLoaded', function () {

  // --- Hamburger Menu Toggle ---
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', function () {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when a nav link is clicked
    const navLinks = navMenu.querySelectorAll('.nav-link');
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      }
    });
  }

  // --- Navbar Scroll Effect ---
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // --- Active Nav Link Highlight ---
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const allNavLinks = document.querySelectorAll('.nav-link');
  allNavLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // --- Scroll Fade-in Animation ---
  const fadeElements = document.querySelectorAll('.fade-in');
  if (fadeElements.length > 0) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  // --- Statistics Counter Animation ---
  const statNumbers = document.querySelectorAll('.stat-item h3');
  if (statNumbers.length > 0) {
    const statsObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(function (stat) {
      statsObserver.observe(stat);
    });
  }

  // --- Logout Button Handler ---
  function handleLogout(e) {
    e.preventDefault();
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
  }

  const logoutBtn = document.getElementById('logoutBtn');
  const navLogout = document.getElementById('navLogout');

  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
  if (navLogout) navLogout.addEventListener('click', handleLogout);

  // --- Update Nav for Logged-in User ---
  updateNavForAuth();
});

/**
 * Animate a number counter from 0 to target value
 */
function animateCounter(element) {
  const target = parseInt(element.getAttribute('data-target'), 10);
  const suffix = element.getAttribute('data-suffix') || '';
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;

  const timer = setInterval(function () {
    current += step;
    if (current >= target) {
      element.textContent = target + suffix;
      clearInterval(timer);
    } else {
      element.textContent = Math.floor(current) + suffix;
    }
  }, 16);
}

/**
 * Show/hide login/logout links based on auth state
 */
function updateNavForAuth() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const loginLink = document.getElementById('navLogin');
  const registerLink = document.getElementById('navRegister');
  const dashboardLink = document.getElementById('navDashboard');
  const logoutLink = document.getElementById('navLogout');

  if (currentUser) {
    if (loginLink) loginLink.style.display = 'none';
    if (registerLink) registerLink.style.display = 'none';
    if (dashboardLink) {
      dashboardLink.style.display = 'inline-block';
      dashboardLink.href = currentUser.role === 'doctor'
        ? 'doctor-dashboard.html'
        : 'patient-dashboard.html';
      dashboardLink.textContent = 'Dashboard';
    }
    if (logoutLink) logoutLink.style.display = 'inline-block';
  } else {
    if (loginLink) loginLink.style.display = 'inline-block';
    if (registerLink) registerLink.style.display = 'inline-block';
    if (dashboardLink) dashboardLink.style.display = 'none';
    if (logoutLink) logoutLink.style.display = 'none';
  }
}

/**
 * Get the currently logged-in user from localStorage
 */
function getCurrentUser() {
  const user = localStorage.getItem('currentUser');
  return user ? JSON.parse(user) : null;
}

/**
 * Protect a page - redirect to login if not authenticated
 */
function requireAuth(requiredRole) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  if (requiredRole && user.role !== requiredRole) {
    window.location.href = user.role === 'doctor'
      ? 'doctor-dashboard.html'
      : 'patient-dashboard.html';
    return null;
  }
  return user;
}
