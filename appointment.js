/**
 * appointment.js - Appointment booking, validation, history, and dashboards
 */

document.addEventListener('DOMContentLoaded', function () {

  // --- Book Appointment Form ---
  const appointmentForm = document.getElementById('appointmentForm');
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', handleAppointmentSubmit);

    // Set minimum date to today
    const dateInput = document.getElementById('appointmentDate');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }
  }

  // --- Appointment History Page ---
  const historyTable = document.getElementById('historyTableBody');
  if (historyTable) {
    renderAppointmentHistory();

    const historySearch = document.getElementById('historySearch');
    const statusFilter = document.getElementById('statusFilter');

    if (historySearch) historySearch.addEventListener('input', filterAppointments);
    if (statusFilter) statusFilter.addEventListener('change', filterAppointments);
  }

  // --- Patient Dashboard ---
  if (document.getElementById('patientDashboard')) {
    const user = requireAuth('patient');
    if (user) loadPatientDashboard(user);
  }

  // --- Doctor Dashboard ---
  if (document.getElementById('doctorDashboard')) {
    const user = requireAuth('doctor');
    if (user) loadDoctorDashboard(user);
  }
});

/**
 * Get all appointments from localStorage
 */
function getAppointments() {
  return JSON.parse(localStorage.getItem('hmsAppointments')) || [];
}

/**
 * Save appointments to localStorage
 */
function saveAppointments(appointments) {
  localStorage.setItem('hmsAppointments', JSON.stringify(appointments));
}

/**
 * Generate unique appointment ID
 */
function generateAppointmentId() {
  return 'APT' + Date.now().toString().slice(-8);
}

/**
 * Handle appointment form submission with validation
 */
function handleAppointmentSubmit(e) {
  e.preventDefault();
  const form = e.target;
  clearFormErrors(form);

  const patientName = document.getElementById('patientName').value.trim();
  const email = document.getElementById('patientEmail').value.trim();
  const phone = document.getElementById('patientPhone').value.trim();
  const doctorId = document.getElementById('doctorSelect').value;
  const department = document.getElementById('department').value.trim();
  const date = document.getElementById('appointmentDate').value;
  const time = document.getElementById('appointmentTime').value;
  const symptoms = document.getElementById('symptoms').value.trim();
  let isValid = true;

  if (!patientName) {
    showFormError('patientName', 'Patient name is required');
    isValid = false;
  }

  if (!email) {
    showFormError('patientEmail', 'Email is required');
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showFormError('patientEmail', 'Please enter a valid email');
    isValid = false;
  }

  if (!phone) {
    showFormError('patientPhone', 'Phone number is required');
    isValid = false;
  }

  if (!doctorId) {
    showFormError('doctorSelect', 'Please select a doctor');
    isValid = false;
  }

  if (!department) {
    showFormError('department', 'Department is required');
    isValid = false;
  }

  if (!date) {
    showFormError('appointmentDate', 'Please select a date');
    isValid = false;
  }

  if (!time) {
    showFormError('appointmentTime', 'Please select a time');
    isValid = false;
  }

  if (!symptoms) {
    showFormError('symptoms', 'Please describe your symptoms');
    isValid = false;
  } else if (symptoms.length < 10) {
    showFormError('symptoms', 'Please provide more details (min 10 characters)');
    isValid = false;
  }

  if (!isValid) return;

  const appointment = {
    id: generateAppointmentId(),
    patientName: patientName,
    patientEmail: email,
    patientPhone: phone,
    doctorId: doctorId,
    doctorName: getDoctorName(doctorId),
    department: department,
    date: date,
    time: time,
    symptoms: symptoms,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  const appointments = getAppointments();
  appointments.push(appointment);
  saveAppointments(appointments);

  const successMsg = document.getElementById('appointmentSuccess');
  if (successMsg) {
    successMsg.textContent = 'Appointment booked successfully! ID: ' + appointment.id;
    successMsg.classList.add('show');
  }

  form.reset();
  document.getElementById('department').value = '';

  setTimeout(function () {
    if (successMsg) successMsg.classList.remove('show');
  }, 5000);
}

/**
 * Show form validation error
 */
function showFormError(fieldId, message) {
  const errorEl = document.getElementById(fieldId + 'Error');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('show');
  }
}

/**
 * Clear all form errors
 */
function clearFormErrors(form) {
  const errors = form.querySelectorAll('.error-msg');
  errors.forEach(function (el) {
    el.classList.remove('show');
    el.textContent = '';
  });
}

/**
 * Render appointment history table
 */
function renderAppointmentHistory(filtered) {
  const tbody = document.getElementById('historyTableBody');
  const noResults = document.getElementById('historyNoResults');
  if (!tbody) return;

  const appointments = filtered || getAppointments();

  if (appointments.length === 0) {
    tbody.innerHTML = '';
    if (noResults) noResults.style.display = 'block';
    return;
  }

  if (noResults) noResults.style.display = 'none';

  tbody.innerHTML = appointments.map(function (apt) {
    const statusClass = apt.status.toLowerCase();
    return `
      <tr>
        <td>${apt.id}</td>
        <td>${apt.doctorName}</td>
        <td>${apt.patientName}</td>
        <td>${apt.department}</td>
        <td>${formatDate(apt.date)}</td>
        <td>${formatTime(apt.time)}</td>
        <td><span class="status-badge status-${statusClass}">${apt.status}</span></td>
      </tr>
    `;
  }).join('');
}

/**
 * Filter appointments by search and status
 */
function filterAppointments() {
  const searchText = document.getElementById('historySearch').value.toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const all = getAppointments();

  const filtered = all.filter(function (apt) {
    const matchesSearch = apt.id.toLowerCase().includes(searchText) ||
      apt.doctorName.toLowerCase().includes(searchText) ||
      apt.patientName.toLowerCase().includes(searchText) ||
      apt.department.toLowerCase().includes(searchText);
    const matchesStatus = !status || apt.status === status;
    return matchesSearch && matchesStatus;
  });

  renderAppointmentHistory(filtered);
}

/**
 * Load patient dashboard data
 */
function loadPatientDashboard(user) {
  document.getElementById('welcomeName').textContent = user.fullName;
  document.getElementById('profileName').textContent = user.fullName;
  document.getElementById('profileEmail').textContent = user.email;
  document.getElementById('profilePhone').textContent = user.phone || 'N/A';
  document.getElementById('profileGender').textContent =
    user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'N/A';

  const appointments = getAppointments().filter(function (apt) {
    return apt.patientEmail === user.email;
  });

  document.getElementById('totalAppointments').textContent = appointments.length;

  // Upcoming appointments
  const today = new Date().toISOString().split('T')[0];
  const upcoming = appointments
    .filter(function (apt) { return apt.date >= today && apt.status !== 'Cancelled'; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); });

  const upcomingEl = document.getElementById('upcomingAppointments');
  if (upcoming.length === 0) {
    upcomingEl.innerHTML = '<p style="color: var(--gray-500); font-size: 0.9rem;">No upcoming appointments.</p>';
  } else {
    upcomingEl.innerHTML = upcoming.slice(0, 3).map(function (apt) {
      return `
        <div class="appointment-item">
          <div class="appointment-item-info">
            <h4>${apt.doctorName}</h4>
            <span>${formatDate(apt.date)} at ${formatTime(apt.time)} - ${apt.department}</span>
          </div>
          <span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span>
        </div>
      `;
    }).join('');
  }

  // Medical history
  const historyEl = document.getElementById('medicalHistory');
  const completed = appointments.filter(function (apt) { return apt.status === 'Completed'; });
  if (completed.length === 0) {
    historyEl.innerHTML = '<p style="color: var(--gray-500); font-size: 0.9rem;">No medical history yet.</p>';
  } else {
    historyEl.innerHTML = completed.slice(0, 4).map(function (apt) {
      return `
        <div class="medical-history-item">
          <h4>${apt.department} - ${apt.doctorName}</h4>
          <p>${formatDate(apt.date)} | ${apt.symptoms.substring(0, 60)}...</p>
        </div>
      `;
    }).join('');
  }

  // Recent activity
  const activityEl = document.getElementById('recentActivity');
  const recent = appointments.slice(-5).reverse();
  if (recent.length === 0) {
    activityEl.innerHTML = '<p style="color: var(--gray-500); font-size: 0.9rem;">No recent activity.</p>';
  } else {
    activityEl.innerHTML = recent.map(function (apt) {
      return `
        <div class="activity-item">
          <div class="activity-icon"><i class="fas fa-calendar-check"></i></div>
          <div class="activity-text">
            Appointment with ${apt.doctorName}
            <span>${formatDate(apt.date)} - ${apt.status}</span>
          </div>
        </div>
      `;
    }).join('');
  }
}

/**
 * Load doctor dashboard data
 */
function loadDoctorDashboard(user) {
  document.getElementById('doctorWelcome').textContent = user.fullName;

  const appointments = getAppointments();
  const today = new Date().toISOString().split('T')[0];

  // Unique patients
  const uniquePatients = new Set(appointments.map(function (a) { return a.patientEmail; }));
  document.getElementById('totalPatients').textContent = uniquePatients.size;

  // Today's appointments
  const todayAppts = appointments.filter(function (apt) { return apt.date === today; });
  document.getElementById('todayAppointments').textContent = todayAppts.length;

  // Upcoming schedule
  const upcoming = appointments
    .filter(function (apt) { return apt.date >= today && apt.status !== 'Cancelled'; })
    .sort(function (a, b) { return a.date.localeCompare(b.date) || a.time.localeCompare(b.time); });

  document.getElementById('upcomingCount').textContent = upcoming.length;

  const scheduleEl = document.getElementById('upcomingSchedule');
  if (upcoming.length === 0) {
    scheduleEl.innerHTML = '<p style="color: var(--gray-500); font-size: 0.9rem;">No upcoming appointments.</p>';
  } else {
    scheduleEl.innerHTML = upcoming.slice(0, 5).map(function (apt) {
      return `
        <div class="appointment-item">
          <div class="appointment-item-info">
            <h4>${apt.patientName}</h4>
            <span>${formatDate(apt.date)} at ${formatTime(apt.time)} - ${apt.department}</span>
          </div>
          <span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span>
        </div>
      `;
    }).join('');
  }

  // Today's list
  const todayEl = document.getElementById('todaySchedule');
  if (todayAppts.length === 0) {
    todayEl.innerHTML = '<p style="color: var(--gray-500); font-size: 0.9rem;">No appointments today.</p>';
  } else {
    todayEl.innerHTML = todayAppts.map(function (apt) {
      return `
        <div class="appointment-item">
          <div class="appointment-item-info">
            <h4>${apt.patientName}</h4>
            <span>${formatTime(apt.time)} - ${apt.symptoms.substring(0, 40)}...</span>
          </div>
          <span class="status-badge status-${apt.status.toLowerCase()}">${apt.status}</span>
        </div>
      `;
    }).join('');
  }

  // Notifications
  const notifEl = document.getElementById('notifications');
  const pending = appointments.filter(function (apt) { return apt.status === 'Pending'; });
  if (pending.length === 0) {
    notifEl.innerHTML = '<p style="color: var(--gray-500); font-size: 0.9rem;">No new notifications.</p>';
  } else {
    notifEl.innerHTML = pending.slice(0, 5).map(function (apt) {
      return `
        <div class="notification-item">
          <div class="notification-dot"></div>
          <div>
            <strong style="font-size: 0.88rem;">New appointment request</strong>
            <p style="font-size: 0.82rem; color: var(--gray-500);">${apt.patientName} - ${formatDate(apt.date)}</p>
          </div>
        </div>
      `;
    }).join('');
  }
}

/**
 * Format date string for display
 */
function formatDate(dateStr) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', options);
}

/**
 * Format time for display
 */
function formatTime(timeStr) {
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return h12 + ':' + minutes + ' ' + ampm;
}

// Initialize sample appointments if none exist
(function initSampleAppointments() {
  const existing = getAppointments();
  if (existing.length > 0) return;

  const samples = [
    {
      id: 'APT10001',
      patientName: 'John Doe',
      patientEmail: 'john@example.com',
      patientPhone: '+1 (555) 123-4567',
      doctorId: 'DR001',
      doctorName: 'Dr. Sarah Mitchell',
      department: 'Cardiology',
      date: '2026-08-01',
      time: '10:00',
      symptoms: 'Chest pain and shortness of breath during exercise',
      status: 'Confirmed',
      createdAt: '2026-07-20T10:00:00Z'
    },
    {
      id: 'APT10002',
      patientName: 'Jane Smith',
      patientEmail: 'jane@example.com',
      patientPhone: '+1 (555) 234-5678',
      doctorId: 'DR003',
      doctorName: 'Dr. Emily Chen',
      department: 'Pediatrics',
      date: '2026-07-28',
      time: '14:30',
      symptoms: 'Persistent fever and cough for 3 days in child',
      status: 'Pending',
      createdAt: '2026-07-22T14:00:00Z'
    },
    {
      id: 'APT10003',
      patientName: 'Robert Brown',
      patientEmail: 'robert@example.com',
      patientPhone: '+1 (555) 345-6789',
      doctorId: 'DR002',
      doctorName: 'Dr. James Anderson',
      department: 'Neurology',
      date: '2026-07-15',
      time: '09:00',
      symptoms: 'Recurring headaches and dizziness',
      status: 'Completed',
      createdAt: '2026-07-10T09:00:00Z'
    },
    {
      id: 'APT10004',
      patientName: 'Maria Garcia',
      patientEmail: 'maria@example.com',
      patientPhone: '+1 (555) 456-7890',
      doctorId: 'DR004',
      doctorName: 'Dr. Michael Roberts',
      department: 'Orthopedics',
      date: '2026-08-05',
      time: '11:00',
      symptoms: 'Knee pain after sports injury',
      status: 'Confirmed',
      createdAt: '2026-07-23T11:00:00Z'
    },
    {
      id: 'APT10005',
      patientName: 'David Lee',
      patientEmail: 'david@example.com',
      patientPhone: '+1 (555) 567-8901',
      doctorId: 'DR005',
      doctorName: 'Dr. Lisa Thompson',
      department: 'Dermatology',
      date: '2026-07-10',
      time: '15:00',
      symptoms: 'Skin rash and itching on arms',
      status: 'Cancelled',
      createdAt: '2026-07-05T15:00:00Z'
    }
  ];

  saveAppointments(samples);
})();
