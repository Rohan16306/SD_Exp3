// dashboard.js
const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    // Auth Check
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
        return;
    }

    // Set Welcome Message
    const username = localStorage.getItem('username') || 'User';
    document.getElementById('welcomeMessage').textContent = `Welcome, ${username.charAt(0).toUpperCase() + username.slice(1)}`;

    // Logout logic
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('username');
        window.location.href = 'index.html';
    });

    let students = [];

    // Elements
    const studentsBody = document.getElementById('studentsBody');
    const emptyState = document.getElementById('emptyState');
    const studentsTable = document.getElementById('studentsTable');
    
    // Modal Elements
    const addStudentModal = document.getElementById('addStudentModal');
    const addStudentBtn = document.getElementById('addStudentBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelAddBtn = document.getElementById('cancelAddBtn');
    const addStudentForm = document.getElementById('addStudentForm');

    // Fetch and Render Table
    async function loadStudents() {
        try {
            const response = await fetch(`${API_URL}/students`);
            students = await response.json();
            renderTable();
        } catch (error) {
            console.error('Error fetching students:', error);
        }
    }

    function renderTable() {
        studentsBody.innerHTML = '';
        
        if (students.length === 0) {
            emptyState.classList.remove('hidden');
            studentsTable.classList.add('hidden');
        } else {
            emptyState.classList.add('hidden');
            studentsTable.classList.remove('hidden');
            
            students.forEach((student, index) => {
                const tr = document.createElement('tr');
                tr.style.animation = `fadeIn 0.3s ease-out ${index * 0.05}s both`;
                
                tr.innerHTML = `
                    <td>#${student.id.toString().padStart(4, '0')}</td>
                    <td style="font-weight: 500">${student.name}</td>
                    <td style="color: var(--text-muted)">${student.email}</td>
                    <td><span style="background: rgba(16, 185, 129, 0.1); color: var(--secondary); padding: 4px 8px; border-radius: 4px; font-size: 0.8rem;">${student.course}</span></td>
                    <td>
                        <button class="btn btn-outline delete-btn" data-id="${student.id}" style="color: var(--danger); border-color: rgba(239, 68, 68, 0.3); padding: 6px 12px; font-size: 0.8rem;">
                            Delete
                        </button>
                    </td>
                `;
                studentsBody.appendChild(tr);
            });

            // Attach delete listeners
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.getAttribute('data-id'));
                    deleteStudent(id);
                });
            });
        }
    }

    // Add Student
    async function addStudent(name, email, course) {
        try {
            const response = await fetch(`${API_URL}/students`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, course })
            });
            if (response.ok) {
                loadStudents(); // Reload from backend
            } else {
                alert('Error adding student. Email might already exist.');
            }
        } catch (error) {
            console.error('Error adding student:', error);
        }
    }

    // Delete Student
    async function deleteStudent(id) {
        if(confirm('Are you sure you want to delete this student?')) {
            try {
                const response = await fetch(`${API_URL}/students/${id}`, {
                    method: 'DELETE'
                });
                if (response.ok) {
                    loadStudents(); // Reload from backend
                }
            } catch (error) {
                console.error('Error deleting student:', error);
            }
        }
    }

    // Modal Logic
    function openModal() {
        addStudentModal.classList.remove('hidden');
        document.getElementById('studentName').focus();
    }

    function closeModal() {
        addStudentModal.classList.add('hidden');
        addStudentForm.reset();
    }

    addStudentBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelAddBtn.addEventListener('click', closeModal);
    
    // Close on overlay click
    addStudentModal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            closeModal();
        }
    });

    // Form Submit
    addStudentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('studentName').value;
        const email = document.getElementById('studentEmail').value;
        const course = document.getElementById('studentCourse').value;
        
        addStudent(name, email, course);
        closeModal();
    });

    // Initial Load
    loadStudents();
});
