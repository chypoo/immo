// ===== CONFIGURATION DE SÉCURITÉ =====

// 🔐 DÉFINIR VOS IDENTIFIANTS ICI
const ADMIN_CREDENTIALS = {
    username: 'admin',              // ⚠️ CHANGEZ CE USERNAME
    password: 'Budget2026',         // ⚠️ CHANGEZ CE MOT DE PASSE
    pin: '2403'                     // Code PIN optionnel
};

// Configuration de sécurité
const MAX_LOGIN_ATTEMPTS = 5;       // Nombre max de tentatives
const LOCKOUT_TIME = 15;             // Temps de blocage en minutes
const SESSION_DURATION = 480;        // Durée de session en minutes (8 heures)

// ===== GESTION DES TENTATIVES =====
let loginAttempts = parseInt(localStorage.getItem('loginAttempts')) || 0;
let lockoutUntil = parseInt(localStorage.getItem('lockoutUntil')) || 0;

// ===== VÉRIFIER SI COMPTE BLOQUÉ =====
function checkLockout() {
    const now = Date.now();
    
    if (lockoutUntil > now) {
        const remainingMinutes = Math.ceil((lockoutUntil - now) / 60000);
        const warningEl = document.getElementById('attemptsWarning');
        if (warningEl) {
            warningEl.textContent = `⚠️ Compte temporairement bloqué. Réessayez dans ${remainingMinutes} minute(s).`;
            warningEl.classList.add('show');
        }
        
        // Désactiver le formulaire
        const btnLogin = document.querySelector('.btn-login');
        if (btnLogin) {
            btnLogin.disabled = true;
            btnLogin.style.opacity = '0.5';
            btnLogin.style.cursor = 'not-allowed';
        }
        
        return true;
    }
    
    // Réinitialiser si le temps est écoulé
    if (lockoutUntil > 0 && lockoutUntil <= now) {
        loginAttempts = 0;
        lockoutUntil = 0;
        localStorage.setItem('loginAttempts', '0');
        localStorage.setItem('lockoutUntil', '0');
    }
    
    return false;
}

// ===== AFFICHER/MASQUER MOT DE PASSE =====
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.querySelector('.password-toggle');
    
    if (passwordInput && toggleIcon) {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleIcon.textContent = '🙈';
        } else {
            passwordInput.type = 'password';
            toggleIcon.textContent = '👁️';
        }
    }
}

// ===== GÉRER LA CONNEXION =====
function handleLogin(event) {
    event.preventDefault();
    
    // Vérifier si bloqué
    if (checkLockout()) {
        return;
    }
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const errorMessage = document.getElementById('errorMessage');
    
    // Vérifier les identifiants
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // ✅ CONNEXION RÉUSSIE
        
        // Réinitialiser les tentatives
        loginAttempts = 0;
        localStorage.setItem('loginAttempts', '0');
        localStorage.removeItem('lockoutUntil');
        
        // Créer une session
        const sessionData = {
            username: username,
            loginTime: Date.now(),
            expiresAt: Date.now() + (SESSION_DURATION * 60000),
            rememberMe: rememberMe
        };
        
        // Sauvegarder la session
        if (rememberMe) {
            localStorage.setItem('adminSession', JSON.stringify(sessionData));
        } else {
            sessionStorage.setItem('adminSession', JSON.stringify(sessionData));
        }
        
        // Animation de succès
        errorMessage.style.background = '#d1fae5';
        errorMessage.style.color = '#065f46';
        errorMessage.textContent = '✅ Connexion réussie ! Redirection...';
        errorMessage.classList.add('show');
        
        // Rediriger vers l'admin
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1000);
        
    } else {
        // ❌ IDENTIFIANTS INCORRECTS
        
        loginAttempts++;
        localStorage.setItem('loginAttempts', loginAttempts.toString());
        
        const remainingAttempts = MAX_LOGIN_ATTEMPTS - loginAttempts;
        
        if (remainingAttempts > 0) {
            errorMessage.textContent = `❌ Identifiants incorrects ! Il vous reste ${remainingAttempts} tentative(s).`;
            errorMessage.classList.add('show');
            
            // Avertissement si peu de tentatives restantes
            if (remainingAttempts <= 2) {
                const warningEl = document.getElementById('attemptsWarning');
                if (warningEl) {
                    warningEl.textContent = `⚠️ Attention : Plus que ${remainingAttempts} tentative(s) avant blocage !`;
                    warningEl.classList.add('show');
                }
            }
        } else {
            // Bloquer le compte
            lockoutUntil = Date.now() + (LOCKOUT_TIME * 60000);
            localStorage.setItem('lockoutUntil', lockoutUntil.toString());
            
            errorMessage.textContent = `🚫 Compte bloqué pour ${LOCKOUT_TIME} minutes suite à trop de tentatives !`;
            errorMessage.classList.add('show');
            
            checkLockout();
        }
        
        // Effacer le formulaire
        const passwordInput = document.getElementById('password');
        if (passwordInput) {
            passwordInput.value = '';
            passwordInput.focus();
        }
        
        // Faire trembler le formulaire
        const loginBox = document.querySelector('.login-box');
        if (loginBox) {
            loginBox.style.animation = 'shake 0.5s';
            setTimeout(() => {
                loginBox.style.animation = '';
            }, 500);
        }
    }
}

// ===== MOT DE PASSE OUBLIÉ =====
function showForgotPassword() {
    const message = `
📧 Pour réinitialiser votre mot de passe, contactez-nous :

📱 WhatsApp: +216 29 842 320
📧 Email: contact@immobilierbudgetplus.tn

Nous vous aiderons à récupérer l'accès à votre compte.
    `;
    
    alert(message);
}

// ===== VÉRIFIER AU CHARGEMENT (LOGIN PAGE) =====
if (window.location.pathname.includes('login.html')) {
    window.addEventListener('load', () => {
        checkLockout();
        
        // Afficher le nombre de tentatives restantes si applicable
        if (loginAttempts > 0 && loginAttempts < MAX_LOGIN_ATTEMPTS) {
            const remainingAttempts = MAX_LOGIN_ATTEMPTS - loginAttempts;
            const warningEl = document.getElementById('attemptsWarning');
            if (warningEl) {
                warningEl.textContent = `ℹ️ Tentatives restantes : ${remainingAttempts}`;
                warningEl.style.background = '#dbeafe';
                warningEl.style.color = '#1e40af';
                warningEl.classList.add('show');
            }
        }
    });
}

// ===== FONCTION DE DÉCONNEXION =====
function logout() {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
        localStorage.removeItem('adminSession');
        sessionStorage.removeItem('adminSession');
        window.location.href = 'login.html';
    }
}

// ===== VÉRIFIER LA SESSION =====
function checkSession() {
    const session = JSON.parse(localStorage.getItem('adminSession') || sessionStorage.getItem('adminSession') || 'null');
    
    if (!session) {
        // Pas de session, rediriger vers login
        alert('⚠️ Vous devez vous connecter pour accéder à cette page.');
        window.location.href = 'login.html';
        return false;
    }
    
    // Vérifier si la session a expiré
    if (Date.now() > session.expiresAt) {
        localStorage.removeItem('adminSession');
        sessionStorage.removeItem('adminSession');
        alert('⏱️ Votre session a expiré. Veuillez vous reconnecter.');
        window.location.href = 'login.html';
        return false;
    }
    
    return true;
}

// ===== RENOUVELER LA SESSION =====
function renewSession() {
    const session = JSON.parse(localStorage.getItem('adminSession') || sessionStorage.getItem('adminSession') || 'null');
    
    if (session) {
        session.expiresAt = Date.now() + (SESSION_DURATION * 60000);
        
        if (session.rememberMe) {
            localStorage.setItem('adminSession', JSON.stringify(session));
        } else {
            sessionStorage.setItem('adminSession', JSON.stringify(session));
        }
    }
}

// Renouveler la session à chaque activité (seulement sur admin.html)
if (window.location.pathname.includes('admin.html')) {
    document.addEventListener('click', renewSession);
    document.addEventListener('keypress', renewSession);
}