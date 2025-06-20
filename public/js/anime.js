document.addEventListener('DOMContentLoaded', function() {
    const alphabetLinks = document.querySelectorAll('.alphabet-nav .nav-link');
    const animeCards = document.querySelectorAll('.anime-card');
    const filteredTitle = document.getElementById('filtered-title');

    // URL'den filtre parametresini al
    const urlParams = new URLSearchParams(window.location.search);
    const filterParam = urlParams.get('filter');

    // Tüm anime kartlarını göster
    function showAllAnimes() {
        animeCards.forEach(card => {
            card.closest('.col-12').style.display = '';
        });
        filteredTitle.textContent = 'Tüm Animeler';
        
        // Tüm linklerden active sınıfını kaldır
        alphabetLinks.forEach(link => link.classList.remove('active'));
        
        // "Tümü" linkini aktif yap
        const allLink = Array.from(alphabetLinks).find(link => !link.getAttribute('href').includes('filter='));
        if (allLink) allLink.classList.add('active');
    }

    // Seçili harfe göre animeleri filtrele
    function filterAnimes(letter) {
        let visibleCount = 0;
        animeCards.forEach(card => {
            const animeTitle = card.querySelector('.anime-info h3').textContent.trim();
            const parent = card.closest('.col-12');
            
            if (!letter) {
                parent.style.display = '';
                visibleCount++;
            } else {
                if (animeTitle.toUpperCase().startsWith(letter)) {
                    parent.style.display = '';
                    visibleCount++;
                } else {
                    parent.style.display = 'none';
                }
            }
        });

        // Filtre başlığını güncelle
        if (!letter) {
            filteredTitle.textContent = 'Tüm Animeler';
        } else {
            filteredTitle.textContent = `"${letter}" Harfi ile Başlayan Animeler (${visibleCount} sonuç)`;
        }

        // Aktif link stilini güncelle
        alphabetLinks.forEach(link => {
            const href = link.getAttribute('href');
            const linkLetter = href.includes('filter=') ? href.split('=')[1] : null;
            if ((!letter && !linkLetter) || (letter === linkLetter)) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    // Harf linklerine tıklama olayı ekle
    alphabetLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            if (window.location.pathname.includes('index.html')) {
                // index.html'de normal link davranışını koru
                return true;
            }
            
            e.preventDefault();
            
            // Aktif link stilini güncelle
            alphabetLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            // Seçili harfe göre filtrele
            const selectedLetter = this.getAttribute('href').split('=')[1];
            filterAnimes(selectedLetter);

            // URL'i güncelle
            const newUrl = selectedLetter ? 
                `${window.location.pathname}?filter=${selectedLetter}` : 
                window.location.pathname;
            window.history.pushState({}, '', newUrl);
        });
    });

    // Sayfa yüklendiğinde URL'deki filtreyi uygula
    if (filterParam) {
        filterAnimes(filterParam);
    } else {
        showAllAnimes();
    }
}); 