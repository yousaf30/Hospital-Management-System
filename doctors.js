/**
 * doctors.js - Doctor listing, search, and department filter
 */

// Doctor data with verified Unsplash images
const doctorsData = [
  {
    id: 'DR001',
    name: 'Dr. Sarah Mitchell',
    department: 'Cardiology',
    experience: '15 Years',
    availability: 'Mon - Fri, 9AM - 5PM',
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    id: 'DR002',
    name: 'Dr. James Anderson',
    department: 'Neurology',
    experience: '12 Years',
    availability: 'Mon - Sat, 10AM - 6PM',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    id: 'DR003',
    name: 'Dr. Emily Chen',
    department: 'Pediatrics',
    experience: '10 Years',
    availability: 'Tue - Sat, 8AM - 4PM',
    image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    id: 'DR004',
    name: 'Dr. Michael Roberts',
    department: 'Orthopedics',
    experience: '18 Years',
    availability: 'Mon - Fri, 9AM - 3PM',
    image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    id: 'DR005',
    name: 'Dr. Lisa Thompson',
    department: 'Dermatology',
    experience: '8 Years',
    availability: 'Wed - Sun, 10AM - 5PM',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    id: 'DR006',
    name: 'Dr. David Kumar',
    department: 'General Surgery',
    experience: '20 Years',
    availability: 'Mon - Thu, 8AM - 2PM',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&h=500&q=80'
  },
  {
    id: 'DR007',
    name: 'Dr. Rachel Green',
    department: 'Gynecology',
    experience: '14 Years',
    availability: 'Mon - Fri, 9AM - 5PM',
    image: 'dr_rachel_green.png'
  },
  {
    id: 'DR008',
    name: 'Dr. Robert Wilson',
    department: 'Ophthalmology',
    experience: '11 Years',
    availability: 'Tue - Sat, 9AM - 4PM',
    image: 'dr_robert_wilson.png'
  },
  {
    id: 'DR009',
    name: 'Dr. Anna Martinez',
    department: 'Psychiatry',
    experience: '9 Years',
    availability: 'Mon - Wed, 10AM - 6PM',
    image: 'dr_anna_martinez.png'
  }
];

document.addEventListener('DOMContentLoaded', function () {
  const doctorsGrid = document.getElementById('doctorsGrid');
  const searchInput = document.getElementById('doctorSearch');
  const departmentFilter = document.getElementById('departmentFilter');
  const doctorSelect = document.getElementById('doctorSelect');

  // Render doctors on doctors page
  if (doctorsGrid) {
    renderDoctors(doctorsData);

    if (searchInput) {
      searchInput.addEventListener('input', filterDoctors);
    }
    if (departmentFilter) {
      departmentFilter.addEventListener('change', filterDoctors);
    }
  }

  // Populate doctor dropdown on appointment page
  if (doctorSelect) {
    populateDoctorDropdown();
    doctorSelect.addEventListener('change', updateDepartment);
  }
});

/**
 * Render doctor cards into the grid
 */
function renderDoctors(doctors) {
  const grid = document.getElementById('doctorsGrid');
  const noResults = document.getElementById('noResults');

  if (!grid) return;

  if (doctors.length === 0) {
    grid.innerHTML = '';
    if (noResults) noResults.style.display = 'block';
    return;
  }

  if (noResults) noResults.style.display = 'none';

  grid.innerHTML = doctors.map(function (doc) {
    return `
      <div class="doctor-card fade-in">
        <div class="doctor-img-wrap">
          <img src="${doc.image}" alt="${doc.name}" loading="lazy">
        </div>
        <div class="doctor-info">
          <h3>${doc.name}</h3>
          <p class="doctor-dept">${doc.department}</p>
          <div class="doctor-meta">
            <span><i class="fas fa-briefcase"></i> ${doc.experience} Experience</span>
            <span><i class="fas fa-clock"></i> ${doc.availability}</span>
          </div>
          <a href="book-appointment.html" class="btn btn-primary btn-sm" style="margin-top: 15px; display: inline-block;">Book Appointment</a>
        </div>
      </div>
    `;
  }).join('');

  // Re-trigger fade-in animation
  const fadeEls = grid.querySelectorAll('.fade-in');
  fadeEls.forEach(function (el, index) {
    setTimeout(function () {
      el.classList.add('visible');
    }, index * 100);
  });
}

/**
 * Filter doctors by search text and department
 */
function filterDoctors() {
  const searchText = document.getElementById('doctorSearch').value.toLowerCase();
  const department = document.getElementById('departmentFilter').value;

  const filtered = doctorsData.filter(function (doc) {
    const matchesSearch = doc.name.toLowerCase().includes(searchText) ||
      doc.department.toLowerCase().includes(searchText);
    const matchesDept = !department || doc.department === department;
    return matchesSearch && matchesDept;
  });

  renderDoctors(filtered);
}

/**
 * Populate doctor select dropdown for appointment form
 */
function populateDoctorDropdown() {
  const select = document.getElementById('doctorSelect');
  if (!select) return;

  select.innerHTML = '<option value="">Select a Doctor</option>';
  doctorsData.forEach(function (doc) {
    select.innerHTML += `<option value="${doc.id}" data-dept="${doc.department}">${doc.name} - ${doc.department}</option>`;
  });
}

/**
 * Auto-fill department when doctor is selected
 */
function updateDepartment() {
  const select = document.getElementById('doctorSelect');
  const deptInput = document.getElementById('department');
  if (!select || !deptInput) return;

  const selected = select.options[select.selectedIndex];
  deptInput.value = selected.getAttribute('data-dept') || '';
}

/**
 * Get doctor name by ID
 */
function getDoctorById(id) {
  return doctorsData.find(function (d) { return d.id === id; });
}

/**
 * Get doctor name string by ID
 */
function getDoctorName(id) {
  const doc = getDoctorById(id);
  return doc ? doc.name : 'Unknown Doctor';
}
