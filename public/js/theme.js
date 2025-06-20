const themeSwitch = document.querySelector('.theme-switch');
const body = document.body;

function toggleTheme() {
    themeSwitch.classList.toggle('light');
    body.classList.toggle('light-theme');
    
    // Tema tercihini localStorage'a kaydet
    const isLight = body.classList.contains('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    
    // Force repaint
    document.documentElement.style.display = 'none';
    document.documentElement.offsetHeight;
    document.documentElement.style.display = '';
}

themeSwitch.addEventListener('click', toggleTheme);

// Sayfa yüklendiğinde tema tercihini kontrol et
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        toggleTheme();
    }
});
