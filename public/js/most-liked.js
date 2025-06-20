// ...existing code...

function createSidebarAnimeCard(doc) {
    const anime = doc.data();
    return `
        <div class="col-12 mb-3">
            <a href="/anime-detail.html?id=${doc.id}" class="text-decoration-none">
                <div class="sidebar-anime-card bg-dark text-white">
                    <div class="row g-0 align-items-center">
                        <div class="col-4">
                            <img src="${anime.resim}" alt="${anime.ad}" class="img-fluid rounded-start">
                        </div>
                        <div class="col-8">
                            <div class="card-body py-2 px-3">
                                <h5 class="card-title text-truncate mb-1">${anime.ad}</h5>
                                <p class="card-text small text-truncate mb-1">${anime.turler ? anime.turler.join(', ') : 'Belirtilmemiş'}</p>
                                <p class="card-text small mb-0">Bölüm: ${anime.sezonlar.reduce((total, sezon) => total + sezon.bolumler.length, 0)}</p>
                                <p class="card-text small mb-0">Sezon: ${anime.sezonlar.length}</p>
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
