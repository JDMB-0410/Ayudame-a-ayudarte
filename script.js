/* ==============================================
   BASE DE DATOS SIMULADA Y ESTADO
   ============================================== */
const demoUsers = [
    { email: "alumno@ayuda.com", pass: "123", role: "alumno", name: "David M.", desc: "Optimiza tu aprendizaje de forma inteligente." }
];

let currentUser = null;
let selectedSubject = "";
let selectedTime = "";
let purchasedClasses = []; 

/* ==============================================
   SISTEMA DE MODALES PROFESIONAL
   ============================================== */
function showModal(title, messageHTML, type, onConfirmCallback = null) {
    const overlay = document.getElementById('custom-modal');
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-message').innerHTML = messageHTML; 
    
    const actionsEl = document.getElementById('modal-actions');
    actionsEl.innerHTML = ''; 

    if (type === 'alert' || type === 'info') {
        const btnOk = document.createElement('button');
        btnOk.className = 'btn btn-primary';
        btnOk.innerText = type === 'info' ? 'Cerrar Perfil' : 'Aceptar';
        btnOk.onclick = () => { closeModal(); if (onConfirmCallback) onConfirmCallback(); };
        actionsEl.appendChild(btnOk);
    } 
    else if (type === 'confirm') {
        const btnCancel = document.createElement('button');
        btnCancel.className = 'btn btn-outline';
        btnCancel.innerText = 'Cancelar';
        btnCancel.onclick = closeModal;

        const btnConfirm = document.createElement('button');
        btnConfirm.className = 'btn';
        btnConfirm.style.background = 'var(--danger-red)';
        btnConfirm.innerText = 'Sí, continuar';
        btnConfirm.onclick = () => { closeModal(); if (onConfirmCallback) onConfirmCallback(); };

        actionsEl.appendChild(btnCancel);
        actionsEl.appendChild(btnConfirm);
    }

    overlay.classList.add('active');
}

function closeModal() {
    document.getElementById('custom-modal').classList.remove('active');
}

/* ==============================================
   NAVEGACIÓN Y AUTENTICACIÓN
   ============================================== */
function navigateTo(id) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    window.scrollTo(0, 0); // Reset scroll position naturally
    
    if (id === 'view-my-classes') renderMyClasses();
}

function handleLogin() {
    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-pass').value.trim();
    
    // Basic Form Validation
    if(!email || !pass) {
        showModal("Campos Incompletos", "Por favor, ingresa tu correo y contraseña.", "alert");
        return;
    }

    const user = demoUsers.find(u => u.email === email && u.pass === pass);

    if (user) {
        currentUser = user;
        document.getElementById('welcome-title').innerText = `¡Hola, ${user.name}!`;
        document.getElementById('welcome-desc').innerText = user.desc;
        
        // Setup User Widget
        const userWidget = document.getElementById('user-profile-widget');
        userWidget.querySelector('.user-name-label').innerText = user.name;
        // Generate Initials
        const initials = user.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
        userWidget.querySelector('.profile-initials-text').innerText = initials;
        userWidget.classList.add('active');
        
        document.querySelectorAll('.role-section').forEach(s => s.style.display = 'none');
        document.getElementById(`${user.role}-options`).style.display = 'block';
        navigateTo('view-home');
    } else {
        showModal("Acceso Denegado", "Credenciales incorrectas. Verifica tus datos e intenta nuevamente.", "alert");
    }
}

function logout() {
    currentUser = null;
    document.getElementById('user-profile-widget').classList.remove('active');
    document.getElementById('login-email').value = '';
    document.getElementById('login-pass').value = '';
    navigateTo('view-login');
}

/* ==============================================
   FLUJO DE COMPRA Y ALGORITMO
   ============================================== */
function processMatch(learningStyle, event) {
    const subjectInput = document.getElementById('student-subject').value.trim();
    selectedSubject = subjectInput || "Materia General";
    
    document.getElementById('match-style-tag').innerText = "Estilo: " + learningStyle;
    document.getElementById('res-prof-subject').innerText = "Clase de " + selectedSubject;
    
    navigateTo('view-loading');
    
    let step = 0;
    const loadingTexts = ["Analizando tu perfil cognitivo...", "Validando expertos disponibles...", "Calculando índice de afinidad...", "¡Conexión establecida!"];
    const textElement = document.getElementById('loading-text');

    if(window.matchInterval) clearInterval(window.matchInterval);

    window.matchInterval = setInterval(() => {
        if (step < loadingTexts.length) {
            textElement.innerText = loadingTexts[step];
            step++;
        } else {
            clearInterval(window.matchInterval);
            navigateTo('view-match');
        }
    }, 800);
}

function selectTime(el) {
    document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('selected'));
    el.classList.add('selected');
    
    selectedTime = el.getAttribute('data-time');
    const btnPay = document.getElementById('btn-pay');
    btnPay.disabled = false;
    btnPay.classList.remove('disabled');
}

function confirmPayment() {
    const newClass = {
        id: Date.now(), 
        subject: selectedSubject,
        time: selectedTime,
        professor: "Prof. Alejandro Mendoza",
        rating: "★ 4.9 (124 reseñas)",
        credentials: "Licenciatura en Ciencias Exactas. Especialidad en pedagogía adaptativa."
    };
    
    purchasedClasses.unshift(newClass); // Add to beginning of array
    
    // Reset States
    document.getElementById('student-subject').value = '';
    const btnPay = document.getElementById('btn-pay');
    btnPay.disabled = true;
    btnPay.classList.add('disabled');
    document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('selected'));
    selectedTime = "";

    showModal("¡Reserva Exitosa!", "Tu asesoría académica ha sido agendada correctamente. Recibirás un correo con los detalles.", "alert", () => navigateTo('view-my-classes'));
}

/* ==============================================
   RENDERIZADO DE COMPONENTES (CLEAN UI)
   ============================================== */
function renderMyClasses() {
    const container = document.getElementById('classes-container');
    const emptyMsg = document.getElementById('no-classes-msg');
    container.innerHTML = '';

    if (purchasedClasses.length === 0) {
        emptyMsg.style.display = 'block';
    } else {
        emptyMsg.style.display = 'none';
        
        purchasedClasses.forEach(item => {
            const card = document.createElement('div');
            // Utilizamos exclusivamente clases de CSS, CERO estilos en línea.
            card.className = 'purchased-class-card';
            card.setAttribute('onclick', `showProfessorProfile(${item.id})`);
            
            card.innerHTML = `
                <div class="class-header">
                    <h4>${item.subject}</h4>
                    <span class="status-badge">Confirmada</span>
                </div>
                <p class="prof-name">Impartida por: <strong>${item.professor}</strong></p>
                <div class="class-footer">
                    <span class="time-tag">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        ${item.time}
                    </span>
                    <button class="btn-cancel" onclick="event.stopPropagation(); cancelClass(${item.id})">Cancelar Cita</button>
                </div>
            `;
            container.appendChild(card);
        });
    }
}

function showProfessorProfile(classId) {
    const classItem = purchasedClasses.find(c => c.id === classId);
    if(!classItem) return;

    const profileHTML = `
        <div class="prof-profile-modal">
            <h4 style="margin:0; color:var(--text-dark); font-size:1.2rem;">${classItem.professor}</h4>
            <p style="color: var(--brand-teal); font-weight: 700; font-size: 0.85rem; margin: 4px 0 12px 0;">Experto en tu estilo de aprendizaje</p>
            <p style="font-size: 0.9rem; color: var(--text-dark);"><strong>Credenciales:</strong> ${classItem.credentials}</p>
            <div class="badges-container" style="margin-top: 16px; justify-content: flex-start;">
                <span class="badge badge-trust">✓ Identidad Verificada</span>
                <span class="badge badge-star">${classItem.rating}</span>
            </div>
        </div>
        <p style="font-size: 0.85rem; margin-top: 16px; color: var(--text-muted); text-align:left;">Los documentos de este docente han sido validados por nuestro equipo legal.</p>
    `;

    showModal("Perfil del Mentor", profileHTML, "info");
}

function cancelClass(classId) {
    showModal("Cancelar Asesoría", "¿Estás seguro de que deseas cancelar esta clase? Esta acción no se puede deshacer.", "confirm", () => {
        purchasedClasses = purchasedClasses.filter(c => c.id !== classId);
        renderMyClasses();
    });
}

/* ==============================================
   ACCESIBILIDAD Y TECLADO
   ============================================== */
document.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        const overlay = document.getElementById('custom-modal');
        if (overlay.classList.contains('active')) {
            event.preventDefault();
            const modalBtns = document.querySelectorAll('#modal-actions .btn-primary, #modal-actions .btn[style*="danger-red"]');
            if (modalBtns.length > 0) modalBtns[0].click();
            return;
        }

        const activeView = document.querySelector('.view.active');
        if (!activeView) return;

        if (activeView.id === 'view-login') {
            event.preventDefault();
            handleLogin();
        } else if (activeView.id === 'view-search-filters') {
            if (document.activeElement.id === 'student-subject') {
                event.preventDefault();
                navigateTo('view-test');
            }
        }
    }
});