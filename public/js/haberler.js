document.addEventListener('DOMContentLoaded', function() {
    // Filtreleme bağlantılarını ve başlığı seç
    const filterLinks = document.querySelectorAll('.news-filter-nav .nav-link');
    const newsItems = document.querySelectorAll('.news-item');
    const sectionTitle = document.querySelector('.section-title');

    // Başlık güncelleme fonksiyonu
    function updateTitle(category) {
        const titles = {
            'all': 'Tüm Haberler',
            'anime': 'Anime Haberleri',
            'duyuru': 'Duyurular',
            'genel': 'Genel Haberler'
        };
        sectionTitle.textContent = titles[category] || 'Tüm Haberler';
    }

    // Filtreleme fonksiyonu
    function filterNews(category) {
        newsItems.forEach(item => {
            if (category === 'all' || item.dataset.category === category) {
                item.classList.add('active');
                // Animasyon sınıflarını ekle
                item.classList.add('fade-enter');
                setTimeout(() => {
                    item.classList.add('fade-enter-active');
                }, 10);
                setTimeout(() => {
                    item.classList.remove('fade-enter', 'fade-enter-active');
                }, 300);
            } else {
                item.classList.remove('active');
                // Animasyon sınıflarını ekle
                item.classList.add('fade-exit');
                setTimeout(() => {
                    item.classList.add('fade-exit-active');
                }, 10);
                setTimeout(() => {
                    item.classList.remove('fade-exit', 'fade-exit-active');
                }, 300);
            }
        });

        // Başlığı güncelle
        updateTitle(category);
    }

    // Filtreleme bağlantılarına tıklama olayı ekle
    filterLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Aktif sınıfı güncelle
            filterLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Haberleri filtrele
            const category = this.dataset.category;
            filterNews(category);
        });
    });
}); 