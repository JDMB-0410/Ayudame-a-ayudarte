/* ==============================================
   BASE DE DATOS SIMULADA Y VARIABLES DE ESTADO
   ============================================== */
const demoUsers = [
    { email: "alumno@ayuda.com", pass: "123", role: "alumno", name: "Prueba", desc: "Optimiza tu aprendizaje hoy." }
];

let currentUser = null;
let selectedSubject = "";
let selectedTime = "";
let purchasedClasses = []; // Almacén dinámico para las clases contratadas

/* ==============================================
   SISTEMA DE MODALES PERSONALIZADOS
   ============================================== */
function showModal(title, messageHTML, type, onConfirmCallback = null) {
    const overlay = document.getElementById('custom-modal');
    const titleEl = document.getElementById('modal-title');
    const msgEl = document.getElementById('modal-message');
    const actionsEl = document.getElementById('modal-actions');

    titleEl.innerText = title;
    msgEl.innerHTML = messageHTML; 
    actionsEl.innerHTML = ''; 

    if (type === 'alert') {
        const btnOk = document.createElement('button');
        btnOk.className = 'btn';
        btnOk.innerText = 'Aceptar';
        btnOk.onclick = () => {
            closeModal();
            if (onConfirmCallback) onConfirmCallback();
        };
        actionsEl.appendChild(btnOk);
    } 
    else if (type === 'info') {
        const btnClose = document.createElement('button');
        btnClose.className = 'btn';
        btnClose.innerText = 'Cerrar Perfil';
        btnClose.onclick = closeModal;
        actionsEl.appendChild(btnClose);
    }
    else if (type === 'confirm') {
        const btnCancel = document.createElement('button');
        btnCancel.className = 'btn btn-cancel-modal';
        btnCancel.innerText = 'Cancelar';
        btnCancel.onclick = closeModal;

        const btnConfirm = document.createElement('button');
        btnConfirm.className = 'btn';
        btnConfirm.style.background = 'var(--danger-red)';
        btnConfirm.innerText = 'Sí, cancelar cita';
        btnConfirm.onclick = () => {
            closeModal();
            if (onConfirmCallback) onConfirmCallback();
        };

        actionsEl.appendChild(btnCancel);
        actionsEl.appendChild(btnConfirm);
    }

    overlay.classList.add('active');
}

function closeModal() {
    document.getElementById('custom-modal').classList.remove('active');
}

/* ==============================================
   FUNCIONES DE NAVEGACIÓN Y AUTENTICACIÓN
   ============================================== */
function navigateTo(id) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    
    if (id === 'view-my-classes') {
        renderMyClasses();
    }
}

function handleLogin() {
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-pass').value;
    const user = demoUsers.find(u => u.email === email && u.pass === pass);

    if (user) {
        currentUser = user;
        document.getElementById('welcome-title').innerText = `¡Hola, ${user.name}!`;
        document.getElementById('welcome-desc').innerText = user.desc;
        
        // Carga la información en el nuevo widget de la barra superior
        const userWidget = document.getElementById('user-profile-widget');
        userWidget.querySelector('.user-name-label').innerText = user.name;
        userWidget.classList.add('logged-in');
        
        document.querySelectorAll('.role-section').forEach(s => s.style.display = 'none');
        document.getElementById(`${user.role}-options`).style.display = 'block';
        navigateTo('view-home');
    } else {
        showModal("Acceso Denegado", "Las credenciales son incorrectas. Prueba con: alumno@ayuda.com / 123", "alert");
    }
}

function logout() {
    currentUser = null;
    document.getElementById('user-profile-widget').classList.remove('logged-in');
    document.getElementById('login-email').value = '';
    document.getElementById('login-pass').value = '';
    navigateTo('view-login');
}

/* ==============================================
   LÓGICA DEL ALGORITMO Y SELECCIÓN DE HORARIOS
   ============================================== */
function processMatch(learningStyle, event) {
    selectedSubject = document.getElementById('student-subject').value || "Materia General";
    
    document.getElementById('match-style-tag').innerText = "Fortaleza del Docente: " + learningStyle;
    document.getElementById('res-prof-subject').innerText = "Clase de " + selectedSubject;
    
    navigateTo('view-loading');
    
    let step = 0;
    const loadingTexts = ["Analizando perfil...", "Buscando expertos...", "Calculando afinidad...", "¡Conexión establecida!"];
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

/* ==============================================
   GESTIÓN DINÁMICA DE CURSOS Y PERFILES DOCENTES
   ============================================== */
function confirmPayment() {
    const newClass = {
        id: Date.now(), 
        subject: selectedSubject,
        time: selectedTime,
        professor: "Prof. Alejandro Mendoza",
        rating: "★ 4.9 (120 reseñas)",
        credentials: "Licenciatura en Ciencias Exactas. Especialidad en pedagogía adaptativa."
    };
    
    purchasedClasses.push(newClass);
    
    document.getElementById('student-subject').value = '';
    const btnPay = document.getElementById('btn-pay');
    btnPay.disabled = true;
    btnPay.classList.add('disabled');
    document.querySelectorAll('.time-slot').forEach(t => t.classList.remove('selected'));
    selectedTime = "";

    showModal(
        "¡Pago Exitoso!", 
        "Tu asesoría ha sido confirmada y agendada correctamente.", 
        "alert", 
        () => navigateTo('view-my-classes')
    );
}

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
            card.className = 'class-card premium-card';
            card.setAttribute('onclick', `showProfessorProfile(${item.id})`);
            
            card.innerHTML = `
                <h4 style="margin:0; color:var(--brand-teal); font-size:1.15rem; font-weight:800;">Clase de ${item.subject}</h4>
                <p style="margin:5px 0; font-size:0.9rem; color:var(--text-muted);">Impartida por: ${item.professor}</p>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:15px; flex-wrap:wrap; gap:10px;">
                    <span style="background:var(--text-dark); color:white; padding:6px 12px; border-radius:20px; font-size:0.75rem; font-weight:700;">📅 ${item.time}</span>
                    <button class="btn-cancel" onclick="event.stopPropagation(); cancelClass(${item.id})" style="border:1.5px solid var(--danger-red); color:var(--danger-red); background:none; padding:6px 14px; border-radius:8px; font-size:0.75rem; font-weight:700; cursor:pointer; transition:0.3s;">Cancelar Cita</button>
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
            <h4>${classItem.professor}</h4>
            <p style="color: var(--text-muted); font-weight: 600; font-size: 0.85rem; margin-bottom: 12px;">Experto en tu estilo de aprendizaje</p>
            <p><strong>Credenciales:</strong> ${classItem.credentials}</p>
            <div class="badges-container" style="margin-top: 15px; justify-content: center;">
                <span class="badge badge-trust">✓ Identidad Verificada</span>
                <span class="badge badge-star">${classItem.rating}</span>
            </div>
        </div>
        <p style="font-size: 0.85rem; margin-top: 15px; color: var(--text-muted);">Las referencias y documentos de este docente han sido validados por nuestro equipo legal.</p>
    `;

    showModal("Perfil del Mentor", profileHTML, "info");
}

function cancelClass(classId) {
    showModal(
        "Cancelar Asesoría",
        "¿Estás seguro de que deseas cancelar esta clase? Esta acción no se puede deshacer.",
        "confirm",
        () => {
            purchasedClasses = purchasedClasses.filter(c => c.id !== classId);
            renderMyClasses();
        }
    );
}

/* ==============================================
   EVENT LISTENER GLOBAL (TECLA ENTER)
   ============================================== */
document.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        
        const overlay = document.getElementById('custom-modal');
        if (overlay.classList.contains('active')) {
            event.preventDefault();
            const modalBtns = document.querySelectorAll('#modal-actions .btn');
            if (modalBtns.length > 0) modalBtns[modalBtns.length - 1].click();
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