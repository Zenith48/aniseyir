/* filepath: c:\Users\Agit.LAPTOP-6M76MIOD\Desktop\AniSeyir\aniseyir_v6\public\js\adblock-handler.js */
document.addEventListener('DOMContentLoaded', function() {
    // AdBlock tespiti
    const adBlockDetected = document.querySelector('.ad-space').offsetHeight > 0;
    
    if (adBlockDetected) {
        const adSpaces = document.querySelectorAll('.ad-space');
        
        // İlk yükleme için tema kontrolü
        const isLightTheme = document.body.classList.contains('light-theme');
        adSpaces.forEach(space => {
            space.classList.add(isLightTheme ? 'adblock-light' : 'adblock-dark');
        });

        // Tema değişikliği izleme
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.target.classList.contains('light-theme')) {
                    adSpaces.forEach(space => {
                        space.classList.remove('adblock-dark');
                        space.classList.add('adblock-light');
                    });
                } else {
                    adSpaces.forEach(space => {
                        space.classList.remove('adblock-light');
                        space.classList.add('adblock-dark');
                    });
                }
            });
        });

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ['class']
        });
    }
});