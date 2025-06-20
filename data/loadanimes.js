// Firebase yapılandırması
const firebaseConfig = {
    apiKey: "AIzaSyBXyYCsGzxhgeqWQbpvyPaFUZ1Gpf8B2vk",
    authDomain: "aniseyir.firebaseapp.com",
    projectId: "aniseyir",
    storageBucket: "aniseyir.appspot.com",
    messagingSenderId: "370778271281",
    appId: "1:370778271281:web:f9fff503646f102405ef10"
};

// Firebase'i başlat
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Harfe göre anime verilerini getir
async function getAnimeData(letter = null, sortType = null) {
    try {
        let query = db.collection('animeler');
        
        if (letter && letter !== 'Tümü') {
            // Büyük ve küçük harf için sorgu
            const upperLetter = letter.toUpperCase();
            const lowerLetter = letter.toLowerCase();
            
            // Her iki durumu da kontrol et
            query = query.where('ad', '>=', upperLetter)
                        .where('ad', '<=', upperLetter + '\uf8ff')
                        .orderBy('ad');

            const snapshot = await query.get();
            const upperCaseResults = [];
            snapshot.forEach(doc => {
                const data = doc.data();
                if (data.ad && data.turler) {
                    upperCaseResults.push({
                        id: doc.id,
                        ...data
                    });
                }
            });

            // Küçük harf için ikinci sorgu
            query = db.collection('animeler')
                     .where('ad', '>=', lowerLetter)
                     .where('ad', '<=', lowerLetter + '\uf8ff')
                     .orderBy('ad');

            const lowerSnapshot = await query.get();
            const lowerCaseResults = [];
            lowerSnapshot.forEach(doc => {
                const data = doc.data();
                if (data.ad && data.turler) {
                    lowerCaseResults.push({
                        id: doc.id,
                        ...data
                    });
                }
            });

            // Sonuçları birleştir ve tekrar edenleri kaldır
            const allResults = [...upperCaseResults, ...lowerCaseResults];
            const uniqueResults = Array.from(new Map(
                allResults.map(item => [item.id, item])
            ).values());

            console.log('Yüklenen anime sayısı:', uniqueResults.length);
            
            // Update meta tags after loading data
            window.animeMetaManager.updateMetaTags({
                letter: letter,
                sortType: sortType
            });
            
            return uniqueResults;
        } else {
            // Sıralama tipine göre query'i düzenle
            switch(sortType) {
                case 'newest':
                    query = query.orderBy('eklenmeTarihi', 'desc');
                    break;
                case 'oldest':
                    query = query.orderBy('eklenmeTarihi', 'asc');
                    break;
                default:
                    // Varsayılan sıralama (en son eklenene göre)
                    query = query.orderBy('eklenmeTarihi', 'desc');
            }

            const snapshot = await query.get();
            const animes = [];
            snapshot.forEach(doc => {
                const data = doc.data();
                if (data.ad && data.turler) {
                    animes.push({
                        id: doc.id,
                        ...data
                    });
                }
            });
            
            // Update meta tags after loading data
            window.animeMetaManager.updateMetaTags({
                letter: letter,
                sortType: sortType
            });
            
            return animes;
        }

    } catch (error) {
        console.error("Veri çekme hatası:", error);
        throw new Error('Anime verileri yüklenirken bir hata oluştu: ' + error.message);
    }
}

// Anime verilerini sıralama fonksiyonu
async function getSortedAnimes(sortType = 'Tümü') {
    try {
        let query = db.collection('animeler');
        
        switch (sortType) {
            case 'En Son Eklenenler':
                query = query.orderBy('eklenmeTarihi', 'desc');
                break;
            case 'En Eski':
                query = query.orderBy('eklenmeTarihi', 'asc');
                break;
            case 'En Yüksek Puanlı':
                // Önce tüm verileri çek, sonra puana göre sırala
                const ratedSnapshot = await query.get();
                const ratedAnimes = [];
                ratedSnapshot.forEach(doc => {
                    const anime = { id: doc.id, ...doc.data() };
                    ratedAnimes.push(anime);
                });
                return ratedAnimes.sort((a, b) => (b.puan || 0) - (a.puan || 0));
            case 'En Çok İzlenen':
                // Önce tüm verileri çek, sonra izlenme sayısına göre sırala
                const viewedSnapshot = await query.get();
                const viewedAnimes = [];
                viewedSnapshot.forEach(doc => {
                    const anime = { id: doc.id, ...doc.data() };
                    viewedAnimes.push(anime);
                });
                return viewedAnimes.sort((a, b) => (b.izlenmeSayisi || 0) - (a.izlenmeSayisi || 0));
            default:
                query = query.orderBy('ad');
        }

        const snapshot = await query.get();
        const animes = [];
        snapshot.forEach(doc => {
            animes.push({
                id: doc.id,
                ...doc.data()
            });
        });
        return animes;
    } catch (error) {
        console.error("Veri sıralama hatası:", error);
        throw new Error('Animeler sıralanırken bir hata oluştu: ' + error.message);
    }
}

// Anime kartı HTML'i oluştur
function createAnimeCard(anime) {
    return `
        <div class="col-12 col-sm-6 col-lg-4">
                    <div class="anime-card" data-anime-id="${anime.id}">
                        <div class="anime-actions">
                            <button onclick="toggleLike('${anime.id}')" class="btn btn-sm btn-outline-danger">
                                <i class="fas fa-heart"></i> ${anime.likes ? Object.keys(anime.likes).length : 0}
                            </button>
                            <button onclick="toggleFollow('${anime.id}')" class="btn btn-sm btn-outline-primary">
                                <i class="fas fa-plus"></i> Takip Et
                            </button>
                        </div>
                        <a href="anime-detail.html?id=${anime.id}" class="anime-link">
                            <img src="${anime.resim}" alt="${anime.ad}">
                            <div class="anime-details">
                                <p><strong>Tür:</strong> ${anime.turler.join(", ")}</p>
                                <p><strong>Yayın Yılı:</strong> ${anime.yayinYili || 'Belirtilmemiş'}</p>
                                <p><strong>Yayın Durumu:</strong> ${anime.yayinDurumu || 'Devam Ediyor'}</p>
                                <p><strong>Bölüm:</strong> ${anime.sezonlar.reduce((total, sezon) => total + sezon.bolumler.length, 0)}</p>
                                <p><strong>Sezon:</strong> ${anime.sezonlar.length}</p>
                            </div>
                            <div class="anime-info">
                                <h4>${anime.ad}</h4>
                            </div>
                        </a>
                    </div>
                </div>
    `;
}

// Animeleri yükle ve görüntüle (index.html için)
async function animeleriYukle() {
    try {
        const animeListesi = document.querySelector('.row.g-2');
        if (!animeListesi) {
            return;
        }

        animeListesi.innerHTML = '<div class="col-12 text-center"><p>Yükleniyor...</p></div>';

        // Firebase'den animeleri al
        const snapshot = await db.collection("animeler")
            .orderBy("eklenmeTarihi", "desc")
            .limit(12)
            .get();

        if (snapshot.empty) {
            animeListesi.innerHTML = '<div class="col-12 text-center"><p>Henüz anime eklenmemiş.</p></div>';
            return;
        }

        // Her bir anime için kart HTML'i oluştur
        const cards = snapshot.docs.map(doc => {
            const anime = {
                id: doc.id,
                ...doc.data()
            };
            // createAnimeCard fonksiyonunu kullan
            return `
                <div class="col-12 col-sm-6 col-lg-4">
                    <div class="anime-card" data-anime-id="${anime.id}">
                        <div class="anime-actions">
                            <button onclick="toggleLike('${anime.id}')" class="btn btn-sm btn-outline-danger">
                                <i class="fas fa-heart"></i> ${anime.likes ? Object.keys(anime.likes).length : 0}
                            </button>
                            <button onclick="toggleFollow('${anime.id}')" class="btn btn-sm btn-outline-primary">
                                <i class="fas fa-plus"></i> Takip Et
                            </button>
                        </div>
                        <a href="anime-detail.html?id=${anime.id}" class="anime-link">
                            <img src="${anime.resim}" alt="${anime.ad}">
                            <div class="anime-details">
                                <p><strong>Tür:</strong> ${anime.turler.join(", ")}</p>
                                <p><strong>Yayın Yılı:</strong> ${anime.yayinYili || 'Belirtilmemiş'}</p>
                                <p><strong>Yayın Durumu:</strong> ${anime.yayinDurumu || 'Devam Ediyor'}</p>
                                <p><strong>Bölüm:</strong> ${anime.sezonlar.reduce((total, sezon) => total + sezon.bolumler.length, 0)}</p>
                                <p><strong>Sezon:</strong> ${anime.sezonlar.length}</p>
                            </div>
                            <div class="anime-info">
                                <h4>${anime.ad}</h4>
                            </div>
                        </a>
                    </div>
                </div>
            `;
        }).join('');

        // Kartları sayfaya ekle
        animeListesi.innerHTML = cards;

    } catch (error) {
        console.error("Animeler yüklenirken hata oluştu:", error);
        const container = document.querySelector('.row.g-2');
        if (container) {
            container.innerHTML = '<div class="col-12 text-center"><p>Veriler yüklenirken bir hata oluştu. Lütfen sayfayı yenileyin.</p></div>';
        }
    }
}

// Yardımcı fonksiyonlar
function checkUserLogin() {
    return firebase.auth().currentUser !== null;
}

function getCurrentUserId() {
    const user = firebase.auth().currentUser;
    return user ? user.uid : null;
}

function redirectToLogin() {
    window.location.href = 'login.html';
}

async function toggleLike(animeId) {
    if (!checkUserLogin()) {
        redirectToLogin();
        return;
    }

    const user = firebase.auth().currentUser;
    const userId = user.uid;
    const animeRef = db.collection('animeler').doc(animeId);
    const userRef = db.collection('users').doc(userId);

    try {
        await db.runTransaction(async (transaction) => {
            const animeDoc = await transaction.get(animeRef);
            const userDoc = await transaction.get(userRef);
            
            if (!animeDoc.exists) {
                await transaction.set(animeRef, { likes: {} });
            }
            if (!userDoc.exists) {
                await transaction.set(userRef, { likedAnimes: {} });
            }

            const animeLikes = animeDoc.data()?.likes || {};
            const userLikes = userDoc.data()?.likedAnimes || {};

            if (animeLikes[userId]) {
                delete animeLikes[userId];
                delete userLikes[animeId];
            } else {
                animeLikes[userId] = true;
                userLikes[animeId] = true;
            }

            transaction.update(animeRef, { likes: animeLikes });
            transaction.update(userRef, { likedAnimes: userLikes });
        });

        // Update the like button state and counter
        const button = document.querySelector(`button[onclick="toggleLike('${animeId}')"]`);
        if (button) {
            const likeCount = button.querySelector('i').nextSibling;
            if (button.classList.contains('btn-outline-danger')) {
                button.classList.remove('btn-outline-danger');
                button.classList.add('btn-danger');
                likeCount.textContent = ` ${parseInt(likeCount.textContent) + 1}`;
            } else {
                button.classList.remove('btn-danger');
                button.classList.add('btn-outline-danger');
                likeCount.textContent = ` ${parseInt(likeCount.textContent) - 1}`;
            }
        }
    } catch (error) {
        console.error('Beğeni işlemi başarısız:', error);
        alert('Beğeni işlemi sırasında bir hata oluştu');
    }
}

async function toggleFollow(animeId) {
    if (!checkUserLogin()) {
        redirectToLogin();
        return;
    }

    const user = firebase.auth().currentUser;
    const userId = user.uid;
    const animeRef = db.collection('animeler').doc(animeId);
    const userRef = db.collection('users').doc(userId);

    try {
        await db.runTransaction(async (transaction) => {
            const animeDoc = await transaction.get(animeRef);
            const userDoc = await transaction.get(userRef);
            
            if (!animeDoc.exists) {
                await transaction.set(animeRef, { followers: {} });
            }
            if (!userDoc.exists) {
                await transaction.set(userRef, { followingAnimes: {} });
            }

            const animeFollowers = animeDoc.data()?.followers || {};
            const userFollowing = userDoc.data()?.followingAnimes || {};

            if (animeFollowers[userId]) {
                delete animeFollowers[userId];
                delete userFollowing[animeId];
            } else {
                animeFollowers[userId] = true;
                userFollowing[animeId] = true;
            }

            transaction.update(animeRef, { followers: animeFollowers });
            transaction.update(userRef, { followingAnimes: userFollowing });
        });

        // Update the follow button state
        const button = document.querySelector(`button[onclick="toggleFollow('${animeId}')"]`);
        if (button) {
            if (button.classList.contains('btn-outline-primary')) {
                button.classList.remove('btn-outline-primary');
                button.classList.add('btn-primary');
                button.innerHTML = '<i class="fas fa-check"></i> Takip Ediliyor';
            } else {
                button.classList.remove('btn-primary');
                button.classList.add('btn-outline-primary');
                button.innerHTML = '<i class="fas fa-plus"></i> Takip Et';
            }
        }
    } catch (error) {
        console.error('Takip işlemi başarısız:', error);
        alert('Takip işlemi sırasında bir hata oluştu');
    }
}

// Anime detaylarını yükle (anime-detail.html için)
async function animeDetayYukle() {
    const urlParams = new URLSearchParams(window.location.search);
    const animeId = urlParams.get('id');

    try {
        if (!animeId) {
            throw new Error('Anime ID bulunamadı');
        }

        const doc = await db.collection("animeler").doc(animeId).get();
        
        if (!doc.exists) {
            throw new Error('Anime bulunamadı');
        }

        const anime = doc.data();
        
        // Update meta tags first
        window.animeMetaManager.updateAnimeDetailMeta(anime);

        const animeDetailHTML = `
            <!-- Anime Detay Bilgileri -->
            <div class="col-md-4">
                <div class="anime-card mb-4" style="margin:auto;">
                    <img src="${anime.resim}" class="img-fluid" alt="${anime.ad}">
                    <div class="anime-info">
                        <h1 class="h3">${anime.ad}</h1>
                    </div>
                </div>
                <div class="filter-sidebar">
                    <div class="anime-meta">
                        <p><strong>Tür:</strong> ${anime.turler.join(", ")}</p>
                        <p><strong>Yayın Yılı:</strong> ${anime.yayinYili || 'Belirtilmemiş'}</p>
                        <p><strong>Yayın Durumu:</strong> ${anime.yayinDurumu || 'Devam Ediyor'}</p>
                        <p><strong>Bölüm Sayısı:</strong> ${anime.sezonlar.reduce((total, sezon) => total + (sezon.bolumler ? sezon.bolumler.length : 0), 0)}</p>
                    </div>
                    <div class="anime-synopsis mt-3">
                        <h2 class="h4">Özet</h2>
                        <p>${anime.aciklama}</p>
                    </div>
                </div>
            </div>

            <!-- Bölüm Listesi -->
            <div class="col-md-8">
                <div class="filter-sidebar">
                    <div class="episodes-header">
                        <div class="season-filter">
                            <h2 class="sidebar-title">Sezonlar</h2>
                            <select class="season-select" id="seasonSelect">
                                <option value="all">Tüm Sezonlar</option>
                                ${anime.sezonlar.map(sezon => 
                                    `<option value="sezon${sezon.sezonNo}">Sezon ${sezon.sezonNo}</option>`
                                ).join('')}
                            </select>
                        </div>
                    </div>
                    <div class="episode-list">
                        ${anime.sezonlar.map(sezon => 
                            sezon.bolumler.map(bolum => `
                                <a href="watch.html?id=${animeId}&sezon=${sezon.sezonNo}&bolum=${bolum.bolumNo}" 
                                   class="episode-item" 
                                   data-season="sezon${sezon.sezonNo}">
                                   <div class="episode-info">
                                        <div class="episode-number">Bölüm ${bolum.bolumNo}</div>
                                        <div class="episode-title">${bolum.ad || `Bölüm ${bolum.bolumNo}`}</div>
                                   </div>
                                </a>
                            `).join('')
                        ).join('')}
                    </div>
                </div>
            </div>
        `;

        document.querySelector('.anime-detail-container .row').innerHTML = animeDetailHTML;

        // Add CSS styles dynamically
        const styleElement = document.createElement('style');
        styleElement.textContent = `
            .episode-item {
                display: flex;
                padding: 10px;
                text-decoration: none;
                color: inherit;
            }
            
            .episode-info {
                display: flex;
                flex-direction: column;
                width: 100%;
            }
            .episode-number {
                font-weight: bold;
                margin-bottom: 5px;
            }
            .episode-title {
                color: #666;
                font-size: 0.9em;
            }
        `;
        document.head.appendChild(styleElement);

        // Sezon filtreleme işlevselliği
        document.getElementById('seasonSelect').addEventListener('change', function() {
            const selectedSeason = this.value;
            const episodes = document.querySelectorAll('.episode-item');
            
            episodes.forEach(episode => {
                if (selectedSeason === 'all' || episode.dataset.season === selectedSeason) {
                    episode.style.display = 'flex';
                } else {
                    episode.style.display = 'none';
                }
            });
        });

        // Meta etiketleri için event dispatch et
        document.dispatchEvent(new CustomEvent('animeDataLoaded', {
            detail: anime
        }));

    } catch (error) {
        console.error("Anime detayları yüklenirken hata oluştu:", error);
        document.querySelector('.anime-detail-container .row').innerHTML = `
            <div class="alert alert-danger">
                Anime yüklenirken bir hata oluştu: ${error.message}
            </div>
        `;
    }
}

// Benzer animeleri getir fonksiyonunu güncelle
async function getSimilarAnimes(currentAnimeId, genres, limit = 4) {
    try {
        const similarAnimes = [];
        const processedGenres = genres.map(genre => genre.toLowerCase().trim());
        const snapshot = await db.collection('animeler').get();
        
        snapshot.forEach(doc => {
            if (doc.id !== currentAnimeId) {
                const animeData = doc.data();
                const animeGenres = animeData.turler.map(genre => genre.toLowerCase().trim());
                
                // En az bir ortak tür var mı kontrol et
                const hasCommonGenre = animeGenres.some(genre => 
                    processedGenres.includes(genre)
                );
                
                if (hasCommonGenre) {
                    // Ortak tür sayısını hesapla (sıralama için)
                    const commonGenreCount = animeGenres.filter(genre => 
                        processedGenres.includes(genre)
                    ).length;
                    
                    similarAnimes.push({
                        id: doc.id,
                        commonGenres: commonGenreCount,
                        ...animeData
                    });
                }
            }
        });

        // Ortak tür sayısına göre sırala ve limit uygula
        return similarAnimes
            .sort((a, b) => b.commonGenres - a.commonGenres)
            .slice(0, limit);
    } catch (error) {
        console.error('Benzer animeler getirilirken hata:', error);
        return [];
    }
}

// Önerileri göster
function showRecommendations(recommendations) {
    const recommendationsHTML = `
        <div class="recommendations-section mt-4">
            <h3>Benzer Animeler</h3>
            <div class="row g-3">
                ${recommendations.map(anime => createAnimeCard(anime)).join('')}
            </div>
        </div>
    `;
    return recommendationsHTML;
}

// Add new function for watch page
async function animeIzle() {
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const animeId = urlParams.get('id');
        const sezonNo = parseInt(urlParams.get('sezon'));
        const bolumNo = parseInt(urlParams.get('bolum'));

        if (!animeId || isNaN(sezonNo) || isNaN(bolumNo)) {
            throw new Error('Geçersiz video linki!');
        }

        const doc = await db.collection("animeler").doc(animeId).get();
        if (!doc.exists) {
            throw new Error('Anime bulunamadı');
        }

        const anime = { id: animeId, ...doc.data() };
        const sezon = anime.sezonlar.find(s => s.sezonNo === sezonNo);
        if (!sezon) {
            throw new Error('Sezon bulunamadı');
        }

        const bolum = sezon.bolumler.find(b => b.bolumNo === bolumNo);
        if (!bolum) {
            throw new Error('Bölüm bulunamadı');
        }

        // Update meta tags first
        window.animeMetaManager.updateWatchPageMeta(anime, sezonNo, bolumNo, bolum);

        // Store current episode data
        window.currentAnimeData = {
            anime: anime,
            sezon: sezon,
            bolum: bolum
        };

        // Update page content with episode title
        const mainContainer = document.querySelector('.anime-watch-container');
        if (!mainContainer) return;

        const episodeTitle = bolum.baslik || `${bolumNo}. Bölüm`;
        
        mainContainer.innerHTML = `
            <div class="anime-header mb-3">
                <h1 id="animeTitle">${anime.ad} - ${sezonNo}. Sezon ${episodeTitle}</h1>
            </div>
            
            <div class="row">
                <div class="col-md-9">
                    <!-- Fansub alternatifleri -->
                    <!--
                    <div id="fansubAlternatives" class="mb-3">
                        <h3>Fansub Alternatifleri:</h3>
                        <div class="btn-group" role="group">
                            ${bolum.fansublar.map((fansub, index) => `
                                <button type="button" 
                                    class="btn ${index === 0 ? 'btn-primary' : 'btn-outline-primary'} me-2"
                                    onclick="changeFansub('${fansub.fansubAdi}')">
                                    ${fansub.fansubAdi}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    -->

                    <!-- Video container -->
                    <div class="video-container mb-3" id="videoContainer">
                        ${bolum.fansublar[0].videoUrl}
                    </div>

                    <!-- Navigation -->
                    <div class="episode-navigation d-flex justify-content-between mb-4">
                        <a href="watch.html?id=${animeId}&sezon=${sezonNo}&bolum=${bolumNo - 1}" 
                           class="btn btn-primary ${bolumNo === 1 ? 'd-none' : ''}">
                            <i class="fas fa-chevron-left"></i> Önceki Bölüm
                        </a>
                        <a href="watch.html?id=${animeId}&sezon=${sezonNo}&bolum=${bolumNo + 1}"
                           class="btn btn-primary ${bolumNo === sezon.bolumler.length ? 'd-none' : ''}">
                            Sonraki Bölüm <i class="fas fa-chevron-right"></i>
                        </a>
                    </div>
                </div>

                <!-- Episode list -->
                <div class="col-md-3">
                    <div class="episodes-container">
                        <div class="season-filter mb-3">
                            <select class="form-select" id="seasonSelect">
                                ${anime.sezonlar.map(s => `
                                    <option value="${s.sezonNo}" ${s.sezonNo === sezonNo ? 'selected' : ''}>
                                        ${s.sezonNo}. Sezon
                                    </option>
                                `).join('')}
                            </select>
                        </div>
                        <div class="episode-list" id="episodeList">
                            ${sezon.bolumler.map(bolum => `
                                <a href="watch.html?id=${anime.id}&sezon=${sezonNo}&bolum=${bolum.bolumNo}" 
                                   class="episode-item ${bolum.bolumNo === bolumNo ? 'active' : ''}">
                                    <div class="episode-info">
                                        <div class="episode-number">Bölüm ${bolum.bolumNo}</div>
                                        <div class="episode-title">${bolum.ad || `Bölüm ${bolum.bolumNo}`}</div>
                                    </div>
                                </a>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
            <!-- Similar Animes Section -->
            <div class="similar-animes mt-5">
            <h3 class="mt-5">Benzer Animeler</h3>
            <div class="href" style="border:2px solid var(--accent-color); max-width: 300px; margin-bottom: 15px;"> </div>
                <div class="row g-2" id="similarAnimesContainer">
                    <!-- Benzer animeler buraya yüklenecek -->
                </div>
            </div>
        `;

        // Add season change event listener
        document.getElementById('seasonSelect').addEventListener('change', function() {
            const newSezonNo = parseInt(this.value);
            window.location.href = `watch.html?id=${animeId}&sezon=${newSezonNo}&bolum=1`;
        });

        // Load similar animes
        const similarAnimes = await getSimilarAnimes(animeId, anime.turler);
        const similarAnimesContainer = document.getElementById('similarAnimesContainer');
        if (similarAnimesContainer) {
            similarAnimesContainer.innerHTML = similarAnimes.map(anime => createAnimeCard(anime)).join('');
        }

    } catch (error) {
        console.error("Video yükleme hatası:", error);
        const container = document.querySelector('.anime-watch-container');
        if (container) {
            container.innerHTML = `
                <div class="alert alert-danger">
                    ${error.message}
                </div>
            `;
        }
    }
}

// Sayfa yüklendiğinde hangi sayfada olduğumuzu kontrol et ve ilgili fonksiyonu çalıştır
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname;
    if (currentPage.includes('anime-detail.html')) {
        animeDetayYukle();
    } else if (currentPage.includes('watch.html')) {
        animeIzle();
    } else {
        animeleriYukle();
    }
});

// En son eklenen 5 animeyi yükle
function loadSidebarAnimes() {
    const container = document.getElementById('mostLikedContainer');
    if (!container) return;

    // En son eklenen 5 animeyi getir
    db.collection('animeler')
        .orderBy("eklenmeTarihi", "desc") // Eklenme tarihine göre azalan sıralama
        .limit(5) // Sadece ilk 5 sonuç
        .get()
        .then((snapshot) => {
            if (snapshot.empty) {
                container.innerHTML = '<p>Anime bulunamadı</p>';
                return;
            }
            
            let html = '';
            let count = 0;
            snapshot.forEach(doc => {
                if (count < 5) { // Ekstra kontrol
                    const anime = doc.data();
                    html += `
                        <div class="col-12 mb-3">
                            <div class="anime-card">
                                <a href="anime-detail.html?id=${doc.id}" class="anime-link">
                                    <img src="${anime.resim}" alt="${anime.ad}">
                                    <div class="anime-details">
                                        <p><strong>Tür:</strong> ${anime.turler.join(", ")}</p>
                                        <p><strong>Yayın Yılı:</strong> ${anime.yayinYili || 'Belirtilmemiş'}</p>
                                        <p><strong>Yayın Durumu:</strong> ${anime.yayinDurumu || 'Devam Ediyor'}</p>
                                        <p><strong>Bölüm:</strong> ${anime.sezonlar.reduce((total, sezon) => total + sezon.bolumler.length, 0)}</p>
                                        <p><strong>Sezon:</strong> ${anime.sezonlar.length}</p>
                                    </div>
                                    <div class="anime-info">
                                        <h4>${anime.ad}</h4>
                                    </div>
                                </a>
                            </div>
                        </div>
                    `;
                    count++;
                }
            });
            container.innerHTML = html;
        })
        .catch(err => {
            console.error("Veriler yüklenirken hata:", err);
            container.innerHTML = '<p>Yükleme hatası</p>';
        });
}

// Sidebar için anime kartı oluştur
function createSidebarAnimeCard(doc) {
    const anime = doc.data();
    return `
        <div class="col-12 mb-3">
            <div class="anime-card">
                <a href="anime-detail.html?id=${doc.id}" class="anime-link">
                    <img src="${anime.resim}" class="card-img-top" alt="${anime.ad}">
                    <div class="anime-details">
                        <h5>${anime.ad}</h5>
                        <p><strong>Yıl:</strong> ${anime.yayinYili || 'Belirtilmemiş'}</p>
                        <p><strong>Durum:</strong> ${anime.yayinDurumu || 'Devam Ediyor'}</p>
                        <p><strong>Tür:</strong> ${anime.turler.join(", ")}</p>
                        <p class="card-text">Bölüm: ${anime.sezonlar.reduce((total, sezon) => total + sezon.bolumler.length, 0)}</p>
                        <p class="card-text">Sezon: ${anime.sezonlar.length}</p>
                    </div>
                </a>
            </div>
        </div>
    `;
}

// Filtreleme fonksiyonunu güncelle
async function applyFilters() {
    try {
        const selectedGenres = Array.from(document.querySelectorAll('.filter-options .form-check-input:checked'))
            .map(checkbox => checkbox.value.toLowerCase());
        const sortType = document.getElementById('sortSelect').value;
        const container = document.querySelector('.row.g-2');
        const titleElement = document.getElementById('filtered-title');

        let query = db.collection('animeler');
        let animes = [];

        // Temel sorguyu al
        const snapshot = await query.get();
        snapshot.forEach(doc => {
            animes.push({
                id: doc.id,
                ...doc.data()
            });
        });

        // Tür filtrelemesi uygula
        if (selectedGenres.length > 0) {
            animes = animes.filter(anime => {
                const animeGenres = anime.turler.map(tur => tur.toLowerCase());
                return selectedGenres.every(genre => animeGenres.includes(genre));
            });
        }

        // Sıralama uygula
        if (sortType !== 'default') {
            switch(sortType) {
                case 'newest':
                    animes.sort((a, b) => new Date(b.eklenmeTarihi) - new Date(a.eklenmeTarihi));
                    break;
                case 'oldest':
                    animes.sort((a, b) => new Date(a.eklenmeTarihi) - new Date(b.eklenmeTarihi));
                    break;
                case 'highestRated':
                    animes.sort((a, b) => (b.puan || 0) - (a.puan || 0));
                    break;
                case 'mostViewed':
                    animes.sort((a, b) => (b.izlenmeSayisi || 0) - (a.izlenmeSayisi || 0));
                    break;
                default:
                    animes.sort((a, b) => new Date(b.eklenmeTarihi) - new Date(a.eklenmeTarihi));
            }
        }

        // Başlığı güncelle
        let titleText = 'Tüm Animeler';
        if (selectedGenres.length > 0) {
            titleText = `"${selectedGenres.join(', ')}" türündeki animeler`;
        }
        if (sortType === 'newest') {
            titleText += ' (En Yeni)';
        } else if (sortType === 'oldest') {
            titleText += ' (En Eski)';
        } else if (sortType === 'highestRated') {
            titleText += ' (En Yüksek Puanlı)';
        } else if (sortType === 'mostViewed') {
            titleText += ' (En Çok İzlenen)';
        }
        titleElement.textContent = titleText;

        // Sonuçları göster
        if (animes.length === 0) {
            container.innerHTML = '<div class="col-12 text-center"><p>Anime bulunamadı</p></div>';
            return;
        }

        container.innerHTML = animes.map(anime => createAnimeCard(anime)).join('');

    } catch (error) {
        console.error("Filtreleme hatası:", error);
        container.innerHTML = '<div class="col-12 text-center"><p>Bir hata oluştu</p></div>';
    }
}

// Event listener'ları güncelle
document.addEventListener('DOMContentLoaded', function() {
    console.log('Sayfa yüklendi');
    const currentPage = window.location.pathname;
    console.log('Mevcut sayfa:', currentPage);
    
    if (currentPage.endsWith('index.html') || currentPage.endsWith('/')) {
        console.log('Ana sayfa tespit edildi, animeleriYukle() çağrılıyor');
        animeleriYukle();
        loadSidebarAnimes();
    } else if (currentPage.includes('anime-detail.html')) {
        animeDetayYukle();
    } else if (currentPage.includes('watch.html')) {
        animeIzle();
    }
});

// Tür bazlı anime filtreleme fonksiyonu güncellendi
async function getAnimeDataByGenres(genres, sortType = 'default') {
    try {
        let query = db.collection('animeler');
        
        // Önce sıralamayı uygula
        switch(sortType) {
            case 'newest':
                query = query.orderBy('eklenmeTarihi', 'desc');
                break;
            case 'oldest':
                query = query.orderBy('eklenmeTarihi', 'asc');
                break;
            default:
                query = query.orderBy('eklenmeTarihi', 'desc');
        }

        const snapshot = await query.get();
        const filteredAnimes = [];

        snapshot.forEach(doc => {
            const anime = doc.data();
            const animeGenres = anime.turler.map(tur => tur.toLowerCase().replace(/\s+/g, '-'));
            
            // Tüm seçili türleri içeriyor mu kontrol et
            const hasAllGenres = genres.every(genre => 
                animeGenres.includes(genre.toLowerCase())
            );

            if (hasAllGenres) {
                filteredAnimes.push({
                    id: doc.id,
                    ...anime
                });
            }
        });

        // Update meta tags after loading data
        window.animeMetaManager.updateMetaTags({
            genres: genres,
            sortType: sortType
        });
        
        return filteredAnimes;
    } catch (error) {
        console.error("Tür filtreleme hatası:", error);
        throw new Error('Animeler filtrelenirken bir hata oluştu');
    }
}

document.addEventListener('DOMContentLoaded', async function() {
    try {
        // URL'den filtre parametresini al
        const urlParams = new URLSearchParams(window.location.search);
        const filterLetter = urlParams.get('filter') || 'Tümü';
        const genres = urlParams.get('genres') ? urlParams.get('genres').split(',') : [];
        const sortType = urlParams.get('sort') || 'default';

        // Başlığı güncelle
        const titleElement = document.getElementById('filtered-title');
        let titleText = 'Tüm Animeler';

        if (genres.length > 0) {
            titleText = `"${genres.join(', ')}" türündeki animeler`;
        } else if (filterLetter !== 'Tümü') {
            titleText = `"${filterLetter}" harfi ile başlayan animeler`;
        }

        if (sortType === 'newest') {
            titleText += ' (En Yeni)';
        } else if (sortType === 'oldest') {
            titleText += ' (En Eski)';
        }

        titleElement.textContent = titleText;

        // Animeleri getir
        const animes = genres.length === 0 ? await getAnimeData(filterLetter, sortType) : await getAnimeDataByGenres(genres, sortType);
        
        if (animes.length === 0) {
            container.innerHTML = '<div class="col-12 text-center"><p>Bu türlere uygun anime bulunamadı.</p></div>';
            return;
        }

        // Anime kartlarını oluştur
        const animeCards = animes.map(anime => createAnimeCard(anime)).join('');
        container.innerHTML = animeCards;

        // Harf linklerine event listener ekle
        setupLetterFilters();

    } catch (error) {
        console.error('Hata:', error);
        document.querySelector('.row.g-2').innerHTML = 
            '<div class="col-12 text-center"><p>Veriler yüklenirken bir hata oluştu.</p></div>';
    }
});

function applyFilters() {
    const selectedGenres = Array.from(document.querySelectorAll('.filter-options .form-check-input:checked')).map(input => input.value.toLowerCase());
    const container = document.querySelector('.row.g-2');
    if (!container) return;

    try {
        db.collection('animeler')
            .get()
            .then((snapshot) => {
                if (snapshot.empty) {
                    container.innerHTML = '<p>Anime bulunamadı</p>';
                    return;
                }

                const filteredAnimes = snapshot.docs.filter(doc => {
                    const anime = doc.data();
                    const animeGenres = anime.turler.map(tur => tur.toLowerCase());
                    return selectedGenres.every(genre => animeGenres.includes(genre));
                });

                container.innerHTML = `
                    <div class="row g-2">
                        ${filteredAnimes.map(doc => createAnimeCard(doc.data())).join('')}
                    </div>`;
            });
    } catch (error) {
        console.error("Veriler yüklenirken hata:", error);
        container.innerHTML = '<p>Yükleme hatası</p>';
    }
}

// Yeni gerçek zamanlı arama fonksiyonu
async function initializeSearch() {
    const searchInput = document.querySelector('input[type="search"]');
    const searchContainer = document.createElement('div');
    searchContainer.className = 'search-dropdown';
    searchInput.parentNode.appendChild(searchContainer);

    searchInput.addEventListener('focus', function() {
        if (this.value.trim().length > 0) {
            searchContainer.style.display = 'block';
            this.style.borderBottomLeftRadius = '0';
            this.style.borderBottomRightRadius = '0';
            this.style.borderColor = 'var(--accent-color)';
        }
    });

    searchInput.addEventListener('input', async function(e) {
        const query = e.target.value.trim().toLowerCase();
        
        if (query.length < 1) {
            searchContainer.innerHTML = '';
            searchContainer.style.display = 'none';
            this.style.borderRadius = '4px';
            return;
        }

        this.style.borderBottomLeftRadius = '0';
        this.style.borderBottomRightRadius = '0';
        this.style.borderColor = 'var(--accent-color)';

        try {
            const snapshot = await db.collection('animeler')
                .orderBy('ad')
                .get();

            const matches = [];
            snapshot.forEach(doc => {
                const anime = doc.data();
                if (anime.ad && anime.ad.toLowerCase().includes(query)) {
                    matches.push({
                        id: doc.id,
                        ...anime
                    });
                }
            });

            if (matches.length > 0) {
                searchContainer.innerHTML = matches.map(anime => `
                    <a href="anime-detail.html?id=${anime.id}" class="search-item">
                        <div class="search-item-left">
                            <img src="${anime.resim || 'assets/images/default-anime.jpg'}" alt="${anime.ad}">
                            <div class="search-item-info">
                                <span class="search-item-title">${anime.ad}</span>
                                <div class="search-item-stats">
                                    <span>Toplam Sezon: ${anime.sezonlar.length}</span>
                                    <span>|</span>
                                    <span>Toplam Bölüm: ${anime.sezonlar.reduce((total, sezon) => 
                                        total + (sezon.bolumler ? sezon.bolumler.length : 0), 0)}</span>
                                </div>
                            </div>
                        </div>
                    </a>
                `).join('');
                searchContainer.style.display = 'block';
            } else {
                searchContainer.innerHTML = '<div class="no-results">Sonuç bulunamadı</div>';
                searchContainer.style.display = 'block';
            }
        } catch (error) {
            console.error('Arama hatası:', error);
            searchContainer.innerHTML = '<div class="no-results">Hata oluştu</div>';
        }
    });

    // Dropdown'ı kapatmak için döküman tıklamasını dinle
    document.addEventListener('click', function(e) {
        if (!searchInput.contains(e.target) && !searchContainer.contains(e.target)) {
            searchContainer.style.display = 'none';
            searchInput.style.borderRadius = '4px';
            searchInput.style.borderColor = '';
        }
    });
}

// Sayfa yüklendiğinde arama işlevselliğini başlat
document.addEventListener('DOMContentLoaded', function() {
    initializeSearch();
    const currentPage = window.location.pathname;
    if (currentPage.includes('anime-detail.html')) {
        animeDetayYukle();
    } else if (currentPage.includes('watch.html')) {
        animeIzle();
    } else {
        animeleriYukle();
        loadSidebarAnimes();
    }
});

async function loadAnimeEpisode(animeId, sezonNo, bolumNo) {
    try {
        const doc = await db.collection("animeler").doc(animeId).get();
        if (!doc.exists) {
            console.error("Anime bulunamadı");
            return;
        }

        const anime = doc.data();
        const sezon = anime.sezonlar.find(s => s.sezonNo === parseInt(sezonNo));
        if (!sezon) {
            console.error("Sezon bulunamadı");
            return;
        }

        const bolum = sezon.bolumler.find(b => b.bolumNo === parseInt(bolumNo));
        if (!bolum) {
            console.error("Bölüm bulunamadı");
            return;
        }

        // Anime başlığını güncelle
        document.querySelector("#animeTitle").textContent = `${anime.ad} - ${bolum.baslik || `Bölüm ${bolumNo}`}`;

        // Fansub alternatiflerini göster
        const fansubContainer = document.querySelector("#fansubAlternatives");
        if (fansubContainer) {
            fansubContainer.innerHTML = `
                <div class="mb-3">
                    <h6 class="mb-2">Fansub Alternatifleri:</h6>
                    <div class="btn-group" role="group">
                        ${bolum.fansublar.map((fansub, index) => `
                            <button type="button" 
                                class="btn ${index === 0 ? 'btn-primary' : 'btn-outline-primary'}"
                                onclick="changeFansub('${fansub.videoUrl}', this)">
                                ${fansub.fansubAdi}
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        // İlk fansubu varsayılan olarak yükle
        if (bolum.fansublar && bolum.fansublar.length > 0) {
            const videoPlayer = document.querySelector("#videoPlayer");
            if (videoPlayer) {
                videoPlayer.innerHTML = bolum.fansublar[0].videoUrl;
            }
        }

        // Bölüm navigasyonunu güncelle
        updateEpisodeNavigation(anime, sezonNo, bolumNo);
        
    } catch (error) {
        console.error("Bölüm yüklenirken hata:", error);
    }
}

// Bölüm navigasyonunu güncelle
function updateEpisodeNavigation(anime, currentSezonNo, currentBolumNo) {
    const prevBtn = document.querySelector("#prevEpisode");
    const nextBtn = document.querySelector("#nextEpisode");
    
    let prevLink = null;
    let nextLink = null;

    // Önceki ve sonraki bölümleri bul
    const sezonlar = anime.sezonlar;
    currentSezonNo = parseInt(currentSezonNo);
    currentBolumNo = parseInt(currentBolumNo);

    const currentSezon = sezonlar.find(s => s.sezonNo === currentSezonNo);
    if (currentSezon) {
        // Aynı sezonda önceki/sonraki bölüm
        const currentBolumIndex = currentSezon.bolumler.findIndex(b => b.bolumNo === currentBolumNo);
        
        if (currentBolumIndex > 0) {
            prevLink = `watch.html?id=${anime.id}&sezon=${currentSezonNo}&bolum=${currentSezon.bolumler[currentBolumIndex - 1].bolumNo}`;
        } else {
            // Önceki sezon son bölüm
            const prevSezon = sezonlar.find(s => s.sezonNo === currentSezonNo - 1);
            if (prevSezon && prevSezon.bolumler.length > 0) {
                prevLink = `watch.html?id=${anime.id}&sezon=${prevSezon.sezonNo}&bolum=${prevSezon.bolumler[prevSezon.bolumler.length - 1].bolumNo}`;
            }
        }

        if (currentBolumIndex < currentSezon.bolumler.length - 1) {
            nextLink = `watch.html?id=${anime.id}&sezon=${currentSezonNo}&bolum=${currentSezon.bolumler[currentBolumIndex + 1].bolumNo}`;
        } else {
            // Sonraki sezon ilk bölüm
            const nextSezon = sezonlar.find(s => s.sezonNo === currentSezonNo + 1);
            if (nextSezon && nextSezon.bolumler.length > 0) {
                nextLink = `watch.html?id=${anime.id}&sezon=${nextSezon.sezonNo}&bolum=${nextSezon.bolumler[0].bolumNo}`;
            }
        }
    }

    // Butonları güncelle
    if (prevBtn) {
        if (prevLink) {
            prevBtn.href = prevLink;
            prevBtn.classList.remove('disabled');
        } else {
            prevBtn.classList.add('disabled');
            prevBtn.href = '#';
        }
    }

    if (nextBtn) {
        if (nextLink) {
            nextBtn.href = nextLink;
            nextBtn.classList.remove('disabled');
        } else {
            nextBtn.classList.add('disabled');
            nextBtn.href = '#';
        }
    }
}

// Fansub değiştirme fonksiyonu
function changeFansub(videoUrl, button) {
    try {
        // Aktif buton sınıfını güncelle
        document.querySelectorAll('#fansubAlternatives .btn').forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-outline-primary');
        });
        button.classList.remove('btn-outline-primary');
        button.classList.add('btn-primary');

        // Video içeriğini güncelle
        const videoPlayer = document.querySelector("#videoPlayer");
        if (videoPlayer) {
            videoPlayer.innerHTML = videoUrl;
        }
    } catch (error) {
        console.error("Video değiştirme hatası:", error);
    }
}

async function loadAnimeEpisode(animeId, sezonNo, bolumNo) {
    try {
        const doc = await db.collection("animeler").doc(animeId).get();
        if (!doc.exists) {
            throw new Error("Anime bulunamadı");
        }

        const anime = doc.data();
        console.log("Anime data:", anime); // Debugging

        const sezon = anime.sezonlar.find(s => s.sezonNo === parseInt(sezonNo));
        if (!sezon) {
            throw new Error("Sezon bulunamadı");
        }
        console.log("Sezon data:", sezon); // Debugging

        const bolum = sezon.bolumler.find(b => b.bolumNo === parseInt(bolumNo));
        if (!bolum) {
            throw new Error("Bölüm bulunamadı");
        }
        console.log("Bölüm data:", bolum); // Debugging

        // Anime başlığını güncelle
        const titleElement = document.querySelector("#animeTitle");
        if (titleElement) {
            titleElement.textContent = `${anime.ad} - ${bolum.baslik || `Bölüm ${bolumNo}`}`;
        }

        // Fansub alternatiflerini göster
        const fansubContainer = document.querySelector("#fansubAlternatives");
        if (fansubContainer && bolum.fansublar && bolum.fansublar.length > 0) {
            fansubContainer.innerHTML = `
                <div class="fansub-buttons mb-3">
                    <h6 class="mb-2">Fansub Alternatifleri:</h6>
                    <div class="btn-group" role="group">
                        ${bolum.fansublar.map((fansub, index) => `
                            <button type="button" 
                                class="btn ${index === 0 ? 'btn-primary' : 'btn-outline-primary'} me-2"
                                onclick="changeFansub('${fansub.videoUrl}', this, '${fansub.fansubAdi}')">
                                ${fansub.fansubAdi}
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;

            // Video container'ı bul
            const videoContainer = document.querySelector("#videoContainer");
            if (videoContainer) {
                // İlk fansubu varsayılan olarak yükle
                videoContainer.innerHTML = bolum.fansublar[0].videoUrl;
            }
        }

        // Bölüm navigasyonunu güncelle
        updateEpisodeNavigation(anime, sezonNo, bolumNo);

    } catch (error) {
        console.error("Bölüm yüklenirken hata:", error);
        const container = document.querySelector('.anime-watch-container');
        if (container) {
            container.innerHTML = `
                <div class="alert alert-danger">
                    ${error.message}
                </div>
            `;
        }
    }
}

// Fansub değiştirme fonksiyonunu güncelle
function changeFansub(videoUrl, button, fansubAdi) {
    try {
        // Aktif buton sınıfını güncelle
        document.querySelectorAll('#fansubAlternatives .btn').forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-outline-primary');
        });
        button.classList.remove('btn-outline-primary');
        button.classList.add('btn-primary');

        // Video içeriğini güncelle
        const videoContainer = document.querySelector("#videoContainer");
        if (videoContainer) {
            videoContainer.innerHTML = videoUrl;
        }

        // Başlığı güncelle
        const currentTitle = document.querySelector("#animeTitle");
        if (currentTitle) {
            const baseTitleText = currentTitle.textContent.split(' [')[0];
            const episodeTitle = window.currentAnimeData?.bolum?.baslik || 
                `${window.currentAnimeData?.bolum?.bolumNo}. Bölüm`;
            currentTitle.textContent = `${baseTitleText} [${fansubAdi}]`;
        }
    } catch (error) {
        console.error("Video değiştirme hatası:", error);
        alert("Video yüklenirken bir hata oluştu.");
    }
}

// Initialize observer when document is ready
document.addEventListener('DOMContentLoaded', () => {
    window.animeMetaManager.setupAnimeListObserver();
});



