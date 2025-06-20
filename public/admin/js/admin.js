const firebaseConfig = {
        apiKey: "AIzaSyBXyYCsGzxhgeqWQbpvyPaFUZ1Gpf8B2vk", // API keyinizi buraya yapıştırın
        authDomain: "aniseyir.firebaseapp.com",
        projectId: "aniseyir",
        storageBucket: "aniseyir.appspot.com",
        messagingSenderId: "370778271281", // Messaging Sender ID'nizi buraya yapıştırın
        appId: "1:370778271281:web:f9fff503646f102405ef10" // App ID'nizi buraya yapıştırın
    };

// Firebase ve Firestore başlatma
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const storage = firebase.storage();

// Sezon ve Bölüm yönetimi için yardımcı fonksiyonlar
function yeniSezonEkle(containerId = 'sezonlarContainer') {
    const sezonlarContainer = document.getElementById(containerId);
    const sezonSayisi = sezonlarContainer.children.length + 1;
    
    const sezonHTML = `
        <div class="sezon-grup mb-3 p-3 border rounded">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="mb-0">Sezon ${sezonSayisi}</h6>
                <button type="button" class="btn btn-sm btn-danger" onclick="sezonSil(this)">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="bolumler-container"></div>
            <button type="button" class="btn btn-sm btn-info mt-2" onclick="yeniBolumEkle(this)">
                <i class="fas fa-plus"></i> Yeni Bölüm Ekle
            </button>
        </div>
    `;
    sezonlarContainer.insertAdjacentHTML('beforeend', sezonHTML);
}

function yeniBolumEkle(btn) {
    const bolumlerContainer = btn.previousElementSibling;
    const bolumSayisi = bolumlerContainer.children.length + 1;
    
    const bolumHTML = `
        <div class="bolum-grup mb-2">
            <div class="input-group">
                <span class="input-group-text">Bölüm ${bolumSayisi}</span>
                <input type="text" class="form-control" placeholder="Bölüm başlığı">
                <textarea class="form-control" placeholder="Video iframe kodunu buraya yapıştırın" style="min-height: 38px;"></textarea>
                <button type="button" class="btn btn-danger" onclick="bolumSil(this)">
                    <i class="fas fa-times"></i></button>
            </div>
        </div>
    `;
    bolumlerContainer.insertAdjacentHTML('beforeend', bolumHTML);
}

function sezonSil(btn) {
    btn.closest('.sezon-grup').remove();
}

function bolumSil(btn) {
    btn.closest('.bolum-grup').remove();
}

// Sezon ve bölümleri topla
function sezonlariBolumleriBirlestir(containerId = 'sezonlarContainer') {
    const sezonlar = [];
    document.querySelectorAll(`#${containerId} .sezon-grup`).forEach((sezonElem, sezonIndex) => {
        const bolumler = [];
        
        sezonElem.querySelectorAll('.bolum-grup').forEach((bolumElem, bolumIndex) => {
            const bolumBaslik = bolumElem.querySelector('input[placeholder="Bölüm başlığı"]').value.trim();
            const fansubGruplar = bolumElem.querySelectorAll('.fansub-grup');
            const fansublar = [];

            fansubGruplar.forEach(fansubGrup => {
                const inputs = fansubGrup.querySelectorAll('input, textarea');
                const fansubAdi = inputs[0].value.trim();
                const videoUrl = inputs[1].value.trim();
                
                if (fansubAdi && videoUrl) {
                    fansublar.push({
                        fansubAdi: fansubAdi,
                        videoUrl: videoUrl
                    });
                }
            });

            if (bolumBaslik && fansublar.length > 0) {
                bolumler.push({
                    bolumNo: bolumIndex + 1,
                    ad: bolumBaslik,
                    fansublar: fansublar
                });
            }
        });

        if (bolumler.length > 0) {
            sezonlar.push({
                sezonNo: sezonIndex + 1,
                bolumler: bolumler
            });
        }
    });
    return sezonlar;
}

// 📌 Initialize everything when document loads (TEK EVENT LISTENER)
document.addEventListener("DOMContentLoaded", function() {
    // Admin kontrolü
    const isAdmin = localStorage.getItem('isAdmin');
    if (!isAdmin) {
        window.location.href = '../login.html';
        return;
    }
    
    // Event listener'ları ve listeyi bir kere başlat
    initializeEventListeners();
    animeleriListele();
}, { once: true }); // once: true ile sadece bir kere çalışmasını sağla

// 📌 Initialize all event listeners
function initializeEventListeners() {
    // Anime ekleme form listener
    document.getElementById("animeEkleForm").addEventListener("submit", async function (e) {
        e.preventDefault();

        try {
            const formData = {
                ad: this.ad.value.trim(),
                turler: this.turler.value.trim().split(",").map(tur => tur.trim()).filter(tur => tur !== ""),
                aciklama: this.aciklama.value.trim(),
                resim: this.resim.value.trim(),
                eklenmeTarihi: new Date().toISOString(),
                yayinYili: parseInt(this.yayinYili.value) || new Date().getFullYear(),
                yayinDurumu: this.yayinDurumu.value || 'Devam Ediyor',
                sezonlar: []
            };

            // Sezonları ve bölümleri topla
            const sezonlarContainer = document.getElementById('sezonlarContainer');
            const sezonlar = sezonlarContainer.querySelectorAll('.sezon-grup');
            
            sezonlar.forEach((sezon, sezonIndex) => {
                const sezonData = {
                    sezonNo: sezonIndex + 1,
                    bolumler: []
                };

                const bolumler = sezon.querySelectorAll('.bolum-grup');
                bolumler.forEach((bolum, bolumIndex) => {
                    const bolumBaslik = bolum.querySelector('input[placeholder="Bölüm başlığı"]').value;
                    const fansubGruplar = bolum.querySelectorAll('.fansub-grup');
                    
                    const fansublar = [];
                    fansubGruplar.forEach(fansubGrup => {
                        const fansubAdi = fansubGrup.querySelector('input[placeholder*="Fansub adı"]').value;
                        const videoUrl = fansubGrup.querySelector('textarea').value;
                        
                        if (fansubAdi && videoUrl) {
                            fansublar.push({
                                fansubAdi: fansubAdi,
                                videoUrl: videoUrl
                            });
                        }
                    });

                    if (bolumBaslik && fansublar.length > 0) {
                        sezonData.bolumler.push({
                            bolumNo: bolumIndex + 1,
                            ad: bolumBaslik, // Ensure the episode title is saved correctly
                            fansublar: fansublar
                        });
                    }
                });

                if (sezonData.bolumler.length > 0) {
                    formData.sezonlar.push(sezonData);
                }
            });

            // Veri doğrulama
            if (!formData.ad || !formData.turler.length) {
                throw new Error("Anime adı ve en az bir tür gereklidir!");
            }

            if (formData.sezonlar.length === 0) {
                throw new Error("En az bir sezon ve bir bölüm eklemelisiniz!");
            }

            // Firebase'e ekle
            await db.collection("animeler").add(formData);

            alert(`${formData.ad} başarıyla eklendi!`);
            this.reset();
            document.getElementById('sezonlarContainer').innerHTML = '';
            
            bootstrap.Modal.getInstance(document.getElementById('animeEkleModal')).hide();
            animeleriListele();

        } catch (error) {
            alert("Anime eklenirken bir hata oluştu: " + error.message);
        }
    });

    // Anime düzenleme form listener
    document.getElementById("animeDuzenleForm").addEventListener("submit", async function(e) {
        e.preventDefault();
        
        try {
            const animeId = document.getElementById("duzenleAnimeId").value;
            
            // Güncellenmiş verileri hazırla
            const updatedData = {
                ad: this.ad.value.trim(),
                turler: this.turler.value.trim().split(",").map(tur => tur.trim()).filter(tur => tur !== ""),
                aciklama: this.aciklama.value.trim(),
                resim: this.resim.value.trim(),
                yayinYili: parseInt(this.yayinYili.value) || new Date().getFullYear(),
                yayinDurumu: this.yayinDurumu.value || 'Devam Ediyor',
                sezonlar: sezonlariBolumleriBirlestir("duzenleSezonlarContainer")
            };

            // Veri doğrulama
            if (!updatedData.ad || !updatedData.turler.length) {
                throw new Error("Anime adı ve en az bir tür gereklidir!");
            }

            if (updatedData.sezonlar.length === 0) {
                throw new Error("En az bir sezon ve bir bölüm olmalıdır!");
            }

            // Firebase'i güncelle
            await db.collection("animeler").doc(animeId).update(updatedData);

            // Modal'ı kapat
            const modal = document.getElementById('animeDuzenleModal');
            const modalInstance = bootstrap.Modal.getInstance(modal);
            modalInstance.hide();

            alert(`${updatedData.ad} başarıyla güncellendi!`);
            animeleriListele();

        } catch (error) {
            console.error("Güncelleme hatası:", error);
            alert("Anime güncellenirken bir hata oluştu: " + error.message);
        }
    });
}

// 📌 Firestore'dan anime listeleme
async function animeleriListele() {
    const tbody = document.querySelector("#animeListesiTbody"); // Spesifik bir ID kullanıyoruz
    if (!tbody) {
        console.error("Anime listesi tablosu bulunamadı!");
        return;
    }

    // Loading göster
    tbody.innerHTML = "<tr><td colspan='10' class='text-center'>Yükleniyor...</td></tr>";

    try {
        const snapshot = await db.collection("animeler").orderBy("eklenmeTarihi", "desc").get();
        
        if (snapshot.empty) {
            tbody.innerHTML = "<tr><td colspan='10' class='text-center'>Henüz anime eklenmemiş</td></tr>";
            return;
        }

        tbody.innerHTML = ""; // Mevcut içeriği temizle
        
        snapshot.forEach((doc) => {
            const anime = doc.data();
            const row = document.createElement("tr");
            
            // Eklenme tarihini formatlama
            const eklenmeTarihi = anime.eklenmeTarihi ? 
                new Date(anime.eklenmeTarihi).toLocaleDateString('tr-TR') : 
                'Belirtilmemiş';

            const totalBolum = anime.sezonlar?.reduce((total, sezon) => 
                total + (sezon.bolumler?.length || 0), 0) || 0;

            row.innerHTML = `
                <td>${doc.id}</td>
                <td>${eklenmeTarihi}</td>
                <td><img src="${anime.resim || ''}" class="img-thumbnail" width="50" alt="${anime.ad}" onerror="this.src='../assets/img/no-image.png'"></td>
                <td>${anime.ad || ''}</td>
                <td>${anime.turler ? anime.turler.join(", ") : ''}</td>
                <td>${anime.yayinYili || ''}</td>
                <td>${anime.yayinDurumu || 'Devam Ediyor'}</td>
                <td>${anime.sezonlar?.length || 0}</td>
                <td>${totalBolum}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-1" onclick="animeDuzenle('${doc.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="animeSil('${doc.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            tbody.appendChild(row);
        });

    } catch (error) {
        console.error("Listeleme hatası:", error);
        tbody.innerHTML = `<tr><td colspan="10" class="text-center text-danger">Veri yüklenirken bir hata oluştu: ${error.message}</td></tr>`;
    }
}

// 📌 Anime Silme
async function animeSil(animeId) {
    if (confirm("Bu animeyi silmek istediğinize emin misiniz?")) {
        await db.collection("animeler").doc(animeId).delete();
        console.log("Anime silindi:", animeId);
        animeleriListele();
    }
}

// 📌 Anime Düzenleme (Modal'a Verileri Getirme)
async function animeDuzenle(animeId) {
    try {
        const doc = await db.collection("animeler").doc(animeId).get();
        if (!doc.exists) {
            alert("Anime bulunamadı!");
            return;
        }

        const anime = doc.data();
        
        // Form alanlarını doldur
        document.getElementById("duzenleAnimeId").value = animeId;
        document.getElementById("mevcutResim").src = anime.resim;
        document.querySelector("#animeDuzenleForm input[name='ad']").value = anime.ad;
        document.querySelector("#animeDuzenleForm input[name='turler']").value = anime.turler.join(", ");
        document.querySelector("#animeDuzenleForm textarea[name='aciklama']").value = anime.aciklama;
        document.querySelector("#animeDuzenleForm input[name='resim']").value = anime.resim;
        document.querySelector("#animeDuzenleForm input[name='yayinYili']").value = anime.yayinYili || '';
        document.querySelector("#animeDuzenleForm select[name='yayinDurumu']").value = anime.yayinDurumu || 'Devam Ediyor';

        // Sezonları ve bölümleri yükle
        const sezonlarContainer = document.querySelector("#duzenleSezonlarContainer");
        sezonlarContainer.innerHTML = '';

        anime.sezonlar?.forEach((sezon, sezonIndex) => {
            const sezonHTML = `
                <div class="sezon-grup mb-3 p-3 border rounded">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <h6 class="mb-0">Sezon ${sezon.sezonNo}</h6>
                        <button type="button" class="btn btn-sm btn-danger" onclick="sezonSil(this)">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="bolumler-container">
                        ${sezon.bolumler.map((bolum, bolumIndex) => `
                            <div class="bolum-grup mb-2">
                                <div class="input-group mb-2">
                                    <span class="input-group-text">Bölüm ${bolum.bolumNo}</span>
                                    <input type="text" class="form-control" placeholder="Bölüm başlığı" value="${bolum.baslik || bolum.ad}">
                                </div>
                                <div class="fansub-container">
                                    ${bolum.fansublar.map(fansub => `
                                        <div class="fansub-grup mb-2">
                                            <div class="input-group">
                                                <input type="text" class="form-control" placeholder="Fansub adı" value="${fansub.fansubAdi}">
                                                <textarea class="form-control" placeholder="Video iframe kodunu buraya yapıştırın" style="min-height: 38px;">${fansub.videoUrl}</textarea>
                                                <button type="button" class="btn btn-danger btn-sm remove-fansub">
                                                    <i class="fas fa-times"></i>
                                                </button>
                                            </div>
                                        </div>
                                    `).join('')}
                                    <button type="button" class="btn btn-info btn-sm add-fansub">
                                        <i class="fas fa-plus"></i> Yeni Fansub Ekle
                                    </button>
                                </div>
                                <button type="button" class="btn btn-danger btn-sm remove-bolum mt-2">
                                    <i class="fas fa-times"></i> Bölümü Sil
                                </button>
                            </div>
                        `).join('')}
                    </div>
                    <button type="button" class="btn btn-sm btn-info mt-2" onclick="yeniBolumEkle(this)">
                        <i class="fas fa-plus"></i> Yeni Bölüm Ekle
                    </button>
                </div>
            `;
            sezonlarContainer.insertAdjacentHTML('beforeend', sezonHTML);
        });

        // Fansub handlers'ları ekle
        document.querySelectorAll('#duzenleSezonlarContainer .bolum-grup').forEach(setupFansubHandlers);

        // Modal'ı aç
        const animeDuzenleModal = new bootstrap.Modal(document.getElementById('animeDuzenleModal'));
        animeDuzenleModal.show();
    } catch (error) {
        console.error("Anime düzenleme hatası:", error);
        alert("Anime düzenleme sırasında bir hata oluştu!");
    }
}

async function addAnime(animeData) {
    try {
        // Eklenme tarihini ekle
        animeData.eklenmeTarihi = new Date().toISOString();
        
        // Firebase'e ekle
        const docRef = await db.collection("animeler").add(animeData);
        
        console.log("Anime başarıyla eklendi. ID:", docRef.id);
        return docRef.id;
    } catch (error) {
        console.error("Anime ekleme hatası:", error);
        throw error;
    }
}

// Admin çıkış fonksiyonu
function adminLogout() {
    if (confirm('Admin oturumundan çıkmak istediğinize emin misiniz?')) {
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        window.location.href = '../login.html';
    }
}
