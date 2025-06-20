const firebaseConfig = {
    apiKey: "AIzaSyBXyYCsGzxhgeqWQbpvyPaFUZ1Gpf8B2vk",
    authDomain: "aniseyir.firebaseapp.com",
    projectId: "aniseyir",
    storageBucket: "aniseyir.appspot.com",
    messagingSenderId: "370778271281",
    appId: "1:370778271281:web:f9fff503646f102405ef10"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
import { registerUser, loginUser } from './userService.js';

document.addEventListener('DOMContentLoaded', () => {
    // Form switching logic
    const authSwitchers = document.querySelectorAll('.auth-switch-btn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    authSwitchers.forEach(button => {
        button.addEventListener('click', () => {
            authSwitchers.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            if (button.dataset.form === 'login') {
                loginForm.classList.remove('d-none');
                registerForm.classList.add('d-none');
            } else {
                loginForm.classList.add('d-none');
                registerForm.classList.remove('d-none');
            }
        });
    });

    // Registration form handler
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('regEmail').value;
        const password = document.getElementById('regPassword').value;
        const userName = document.getElementById('regUsername').value;

        try {
            const submitButton = registerForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.textContent = 'Kaydediliyor...';

            const result = await registerUser(email, password, userName);
            
            if (result.success) {
                alert('Kayıt başarılı! Giriş yapabilirsiniz.');
                localStorage.setItem('user', JSON.stringify(result.userData));
                // Clear form
                registerForm.reset();
                // Switch to login form
                authSwitchers[0].click();
            } else {
                alert('Kayıt başarısız: ' + result.error);
            }
        } catch (error) {
            alert('Kayıt işlemi sırasında bir hata oluştu.');
            console.error(error);
        } finally {
            const submitButton = registerForm.querySelector('button[type="submit"]');
            submitButton.disabled = false;
            submitButton.textContent = 'Kayıt Ol';
        }
    });

    // Login form handler
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const result = await loginUser(email, password);
            if (result.success) {
                // Store user data in localStorage
                localStorage.setItem('user', JSON.stringify(result.userData));
                window.location.href = 'index.html';
            } else {
                alert('Giriş başarısız: ' + result.error);
            }
        } catch (error) {
            alert('Giriş sırasında bir hata oluştu.');
            console.error(error);
        }
    });
});
