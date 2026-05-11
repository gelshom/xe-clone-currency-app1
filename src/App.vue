<template>
  <div class="app-container">
    <!-- Navigation Bar -->
    <nav class="navbar">
      <a class="brand" href="#">
        <img src="./assets/nyagatare-logo.svg" alt="Nyagatare Urban Clinic logo" class="brand-logo" />
        <div>
          <h1>Nyagatare Urban Clinic</h1>
          <p>Patient Check-in System</p>
        </div>
      </a>
      <div class="status-indicator">
        <div class="status-dot"></div>
        <span>Offline Mode</span>
      </div>
    </nav>

    <!-- Sidebar -->
    <aside class="sidebar" :class="{ active: sidebarOpen }">
      <ul class="sidebar-menu">
        <li>
          <a href="#" @click="currentView = 'dashboard'" :class="{ active: currentView === 'dashboard' }">
            📊 Dashboard
          </a>
        </li>
        <li>
          <a href="#" @click="currentView = 'checkin'" :class="{ active: currentView === 'checkin' }">
            ✅ Patient Check-in
          </a>
        </li>
        <li>
          <a href="#" @click="currentView = 'appointments'" :class="{ active: currentView === 'appointments' }">
            📅 Appointments
          </a>
        </li>
        <li>
          <a href="#" @click="currentView = 'patients'" :class="{ active: currentView === 'patients' }">
            👥 Patients
          </a>
        </li>
        <li>
          <a href="#" @click="currentView = 'analytics'" :class="{ active: currentView === 'analytics' }">
            📈 Analytics
          </a>
        </li>
      </ul>
    </aside>

    <!-- Main Content -->
    <main class="main-content">
      <div class="content-wrapper">
        <!-- Dashboard View -->
        <div v-if="currentView === 'dashboard'" class="fade-in">
          <h2>Check-in Dashboard</h2>
          <div class="grid grid-3">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Today's Patients</h3>
              </div>
              <div style="font-size: 2rem; color: var(--primary-red); font-weight: bold;">
                {{ getTodayPatients().length }}
              </div>
              <p style="color: var(--text-muted);">Total check-ins today</p>
            </div>
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Waiting</h3>
              </div>
              <div style="font-size: 2rem; color: var(--warning-yellow); font-weight: bold;">
                {{ getWaitingPatients().length }}
              </div>
              <p style="color: var(--text-muted);">Patients waiting</p>
            </div>
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Completed</h3>
              </div>
              <div style="font-size: 2rem; color: var(--success-green); font-weight: bold;">
                {{ getCompletedPatients().length }}
              </div>
              <p style="color: var(--text-muted);">Completed today</p>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Recent Activity</h3>
            </div>
            <table class="table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="patient in getRecentPatients()" :key="patient.id">
                  <td>{{ patient.name }}</td>
                  <td>{{ patient.checkInTime }}</td>
                  <td>
                    <span :class="['status-badge', `status-${patient.status.toLowerCase()}`]">
                      {{ patient.status }}
                    </span>
                  </td>
                  <td>
                    <button @click="updatePatientStatus(patient.id)" class="btn btn-sm btn-primary">
                      Update Status
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Patient Check-in View -->
        <div v-if="currentView === 'checkin'" class="fade-in">
          <h2>Patient Check-in</h2>
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">New Patient Registration</h3>
            </div>
            <form @submit.prevent="checkInPatient">
              <div class="grid grid-2">
                <div class="form-group">
                  <label class="form-label">First Name *</label>
                  <input 
                    v-model="newPatient.firstName" 
                    type="text" 
                    class="form-input" 
                    required
                    placeholder="Enter first name"
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Last Name *</label>
                  <input 
                    v-model="newPatient.lastName" 
                    type="text" 
                    class="form-input" 
                    required
                    placeholder="Enter last name"
                  >
                </div>
              </div>
              
              <div class="grid grid-2">
                <div class="form-group">
                  <label class="form-label">Date of Birth *</label>
                  <input 
                    v-model="newPatient.dob" 
                    type="date" 
                    class="form-input" 
                    required
                  >
                </div>
                <div class="form-group">
                  <label class="form-label">Phone Number</label>
                  <input 
                    v-model="newPatient.phone" 
                    type="tel" 
                    class="form-input"
                    placeholder="Enter phone number"
                  >
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Reason for Visit *</label>
                <select v-model="newPatient.reason" class="form-select" required>
                  <option value="">Select reason</option>
                  <option value="General Check-up">General Check-up</option>
                  <option value="Urgent Care">Urgent Care</option>
                  <option value="Follow-up">Follow-up</option>
                  <option value="Vaccination">Vaccination</option>
                  <option value="Lab Work">Lab Work</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Additional Notes</label>
                <textarea 
                  v-model="newPatient.notes" 
                  class="form-input" 
                  rows="3"
                  placeholder="Enter any additional information"
                ></textarea>
              </div>

              <div class="form-group">
                <label class="form-label">
                  <input 
                    v-model="newPatient.hasInsurance" 
                    type="checkbox"
                    style="margin-right: 0.5rem;"
                  >
                  Has Insurance
                </label>
              </div>

              <button type="submit" class="btn btn-primary">
                Check In Patient
              </button>
            </form>
          </div>
        </div>

        <!-- Appointments View -->
        <div v-if="currentView === 'appointments'" class="fade-in">
          <h2>Appointments</h2>
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Scheduled Appointments</h3>
            </div>
            <table class="table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="appointment in appointments" :key="appointment.id">
                  <td>{{ appointment.patientName }}</td>
                  <td>{{ appointment.date }}</td>
                  <td>{{ appointment.time }}</td>
                  <td>{{ appointment.reason }}</td>
                  <td>
                    <span :class="['status-badge', `status-${appointment.status.toLowerCase()}`]">
                      {{ appointment.status }}
                    </span>
                  </td>
                  <td>
                    <button @click="completeAppointment(appointment.id)" class="btn btn-sm btn-success">
                      Complete
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Patients View -->
        <div v-if="currentView === 'patients'" class="fade-in">
          <h2>Patient Records</h2>
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">All Patients</h3>
            </div>
            <div class="form-group">
              <input 
                v-model="patientSearch" 
                type="text" 
                class="form-input" 
                placeholder="Search patients..."
              >
            </div>
            <table class="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Date of Birth</th>
                  <th>Phone</th>
                  <th>Last Visit</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="patient in filteredPatients" :key="patient.id">
                  <td>{{ patient.name }}</td>
                  <td>{{ patient.dob }}</td>
                  <td>{{ patient.phone || 'N/A' }}</td>
                  <td>{{ patient.lastVisit || 'First visit' }}</td>
                  <td>
                    <button @click="viewPatientDetails(patient.id)" class="btn btn-sm btn-primary">
                      View Details
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Analytics View -->
        <div v-if="currentView === 'analytics'" class="fade-in">
          <h2>Analytics & Reports</h2>
          <div class="grid grid-2">
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Patient Demographics</h3>
              </div>
              <div style="padding: 1rem 0;">
                <p><strong>Total Patients:</strong> {{ patients.length }}</p>
                <p><strong>This Week:</strong> {{ getWeeklyPatients() }}</p>
                <p><strong>This Month:</strong> {{ getMonthlyPatients() }}</p>
                <p><strong>Average Wait Time:</strong> 15 minutes</p>
              </div>
            </div>
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">Visit Reasons</h3>
              </div>
              <div style="padding: 1rem 0;">
                <p v-for="(count, reason) in getVisitReasons()" :key="reason">
                  <strong>{{ reason }}:</strong> {{ count }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      currentView: 'dashboard',
      sidebarOpen: false,
      patientSearch: '',
      newPatient: {
        firstName: '',
        lastName: '',
        dob: '',
        phone: '',
        reason: '',
        notes: '',
        hasInsurance: false
      },
      patients: [
        {
          id: 1,
          name: 'John Smith',
          dob: '1985-06-15',
          phone: '555-0123',
          checkInTime: '09:15 AM',
          status: 'Waiting',
          reason: 'General Check-up',
          lastVisit: '2024-01-15'
        },
        {
          id: 2,
          name: 'Maria Garcia',
          dob: '1992-03-22',
          phone: '555-0124',
          checkInTime: '09:30 AM',
          status: 'Checked-In',
          reason: 'Follow-up',
          lastVisit: '2024-02-01'
        },
        {
          id: 3,
          name: 'Robert Johnson',
          dob: '1978-11-08',
          phone: '555-0125',
          checkInTime: '10:00 AM',
          status: 'Completed',
          reason: 'Urgent Care',
          lastVisit: '2024-02-10'
        }
      ],
      appointments: [
        {
          id: 1,
          patientName: 'Sarah Williams',
          date: '2024-02-15',
          time: '11:00 AM',
          reason: 'Vaccination',
          status: 'Scheduled'
        },
        {
          id: 2,
          patientName: 'Michael Brown',
          date: '2024-02-15',
          time: '02:00 PM',
          reason: 'Lab Work',
          status: 'Scheduled'
        }
      ]
    }
  },
  computed: {
    filteredPatients() {
      if (!this.patientSearch) return this.patients;
      return this.patients.filter(patient => 
        patient.name.toLowerCase().includes(this.patientSearch.toLowerCase())
      );
    }
  },
  methods: {
    checkInPatient() {
      const patient = {
        id: this.patients.length + 1,
        name: `${this.newPatient.firstName} ${this.newPatient.lastName}`,
        dob: this.newPatient.dob,
        phone: this.newPatient.phone,
        checkInTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        status: 'Waiting',
        reason: this.newPatient.reason,
        notes: this.newPatient.notes,
        hasInsurance: this.newPatient.hasInsurance,
        lastVisit: new Date().toISOString().split('T')[0]
      };
      
      this.patients.push(patient);
      this.resetForm();
      this.currentView = 'dashboard';
    },
    
    resetForm() {
      this.newPatient = {
        firstName: '',
        lastName: '',
        dob: '',
        phone: '',
        reason: '',
        notes: '',
        hasInsurance: false
      };
    },
    
    updatePatientStatus(patientId) {
      const patient = this.patients.find(p => p.id === patientId);
      if (patient) {
        const statuses = ['Waiting', 'Checked-In', 'Completed'];
        const currentIndex = statuses.indexOf(patient.status);
        patient.status = statuses[(currentIndex + 1) % statuses.length];
      }
    },
    
    completeAppointment(appointmentId) {
      const appointment = this.appointments.find(a => a.id === appointmentId);
      if (appointment) {
        appointment.status = 'Completed';
      }
    },
    
    viewPatientDetails(patientId) {
      const patient = this.patients.find(p => p.id === patientId);
      if (patient) {
        alert(`Patient Details:\n\nName: ${patient.name}\nDOB: ${patient.dob}\nPhone: ${patient.phone}\nLast Visit: ${patient.lastVisit}\nInsurance: ${patient.hasInsurance ? 'Yes' : 'No'}`);
      }
    },
    
    getTodayPatients() {
      return this.patients;
    },
    
    getWaitingPatients() {
      return this.patients.filter(p => p.status === 'Waiting');
    },
    
    getCompletedPatients() {
      return this.patients.filter(p => p.status === 'Completed');
    },
    
    getRecentPatients() {
      return this.patients.slice(-5).reverse();
    },
    
    getWeeklyPatients() {
      return Math.floor(this.patients.length * 0.3);
    },
    
    getMonthlyPatients() {
      return this.patients.length;
    },
    
    getVisitReasons() {
      const reasons = {};
      this.patients.forEach(patient => {
        reasons[patient.reason] = (reasons[patient.reason] || 0) + 1;
      });
      return reasons;
    }
  }
}
</script>
