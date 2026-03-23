// ...existing code...

function createSidebarAnimeCard(doc) {
    const anime = doc.data();
    const totalEpisodes = anime.sezonlar.reduce((total, sezon) => total + sezon.bolumler.length, 0);
    return `
        <div class="col-12">
            <a href="anime-detail.html?id=${doc.id}" class="anime-link" class="text-decoration-none">
                <div class="sidebar-anime-card">
                    <!-- Resim Container -->
                    <div class="card-image-wrapper">
                        <img src="${anime.resim}" alt="${anime.ad}" class="card-image" loading="lazy">
                        <!-- Gradient Overlay -->
                        <div class="card-overlay"></div>
                    </div>
                    <!-- Bilgi Container -->
                    <div class="card-info">
                        <h5 class="card-title">${anime.ad}</h5>
                        <div class="card-meta">
                            <p class="card-genre">${anime.turler ? anime.turler.join(', ') : 'Belirtilmemiş'}</p>
                            <div class="card-stats">
                                <span class="stat"><i class="fas fa-play-circle"></i> ${totalEpisodes}</span>
                                <span class="stat"><i class="fas fa-video"></i> ${anime.sezonlar.length}S</span>
                            </div>
                        </div>
                    </div>
                </div>
            </a>
        </div>
    `;
}

function loadSidebarAnimes() {
    const container = document.getElementById('mostLikedContainer');
    if (!container) return;

    try {
        db.collection('animeler')
            .orderBy('eklenmeTarihi', 'desc')
            .limit(5)
            .get()
            .then((snapshot) => {
                if (snapshot.empty) {
                    container.innerHTML = '<p>Anime bulunamadı</p>';
                    return;
                }
                
                container.innerHTML = `
                    <div class="row g-2">
                        ${snapshot.docs.map(doc => createSidebarAnimeCard(doc)).join('')}
                    </div>`;
            });
    } catch (error) {
        console.error("Veriler yüklenirken hata:", error);
        container.innerHTML = '<p>Yükleme hatası</p>';
    }
}

// ...existing code...
