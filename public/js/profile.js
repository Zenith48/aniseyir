// Profil sayfası işlemleri
document.addEventListener('DOMContentLoaded', async function() {
    const userId = localStorage.getItem('userId');
    if (!userId) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const db = firebase.firestore();
        const userDoc = await db.collection('users').doc(userId).get();
        
        if (!userDoc.exists) {
            throw new Error('Kullanıcı bulunamadı');
        }

        const userData = userDoc.data();

        // HTML elementlerini kontrol ederek güncelle
        const userNameDisplay = document.getElementById('userNameDisplay');
        const editUsername = document.getElementById('editUsername');
        const editEmail = document.getElementById('editEmail');
        const profileImage = document.getElementById('profileImage');
        const likedList = document.getElementById('likedList');
        const followedList = document.getElementById('followedList');

        if (userNameDisplay) userNameDisplay.textContent = userData.userName || 'İsimsiz Kullanıcı';
        if (editUsername) editUsername.value = userData.userName || '';
        if (editEmail) editEmail.value = userData.email || '';

        // Profil resmi kontrolü
        if (profileImage && userData.profileImage) {
            profileImage.src = userData.profileImage;
        }

        // Liste kontrolleri
        if (likedList) {
            const likedAnimes = await loadLikedAnimes(userData.likes || []);
            likedList.innerHTML = likedAnimes;
        }

        if (followedList) {
            const followedAnimes = await loadFollowedAnimes(userData.list || []);
            followedList.innerHTML = followedAnimes;
        }

    } catch (error) {
        console.error('Profil yükleme hatası:', error);
        alert('Profil bilgileri yüklenirken hata oluştu: ' + error.message);
    }

    // Profil resmi yükleme
    const imageUpload = document.getElementById('imageUpload');
    if (imageUpload) {
        imageUpload.addEventListener('change', handleImageUpload);
    }

    // Profil düzenleme formu
    const profileEditForm = document.getElementById('profileEditForm');
    if (profileEditForm) {
        profileEditForm.addEventListener('submit', updateProfile);
    }
});

// Beğenilen animeleri yükle
async function loadLikedAnimes(likedAnimeIds) {
    if (!likedAnimeIds || likedAnimeIds.length === 0) {
        return '<div class="col-12"><p>Henüz beğenilen anime yok</p></div>';
    }

    try {
        let html = '';
        for (const animeId of likedAnimeIds) {
            const animeDoc = await firebase.firestore().collection('animeler').doc(animeId).get();
            if (animeDoc.exists) {
                const anime = animeDoc.data();
                html += createAnimeCard(anime, animeDoc.id);
            }
        }
        return html || '<div class="col-12"><p>Henüz beğenilen anime yok</p></div>';
    } catch (error) {
        console.error('Beğeniler yüklenirken hata:', error);
        return '<div class="col-12"><p>Beğenilen animeler yüklenirken hata oluştu</p></div>';
    }
}

// Takip edilen animeleri yükle
async function loadFollowedAnimes(followedAnimeIds) {
    if (!followedAnimeIds || followedAnimeIds.length === 0) {
        return '<div class="col-12"><p>Henüz takip edilen anime yok</p></div>';
    }

    try {
        let html = '';
        for (const animeId of followedAnimeIds) {
            const animeDoc = await firebase.firestore().collection('animeler').doc(animeId).get();
            if (animeDoc.exists) {
                const anime = animeDoc.data();
                html += createAnimeCard(anime, animeDoc.id);
            }
        }
        return html || '<div class="col-12"><p>Henüz takip edilen anime yok</p></div>';
    } catch (error) {
        console.error('Takip listesi yüklenirken hata:', error);
        return '<div class="col-12"><p>Takip edilen animeler yüklenirken hata oluştu</p></div>';
    }
}

// Çıkış yap
function logout() {
    if (confirm('Çıkış yapmak istediğinize emin misiniz?')) {
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        window.location.href = 'index.html';
    }
}

// Anime kartı oluştur
function createAnimeCard(anime, animeId) {
    return `
        <div class="col-md-4">
            <div class="anime-card">
                <a href="anime-detail.html?id=${animeId}" class="anime-link">
                    <img src="${anime.resim}" alt="${anime.ad}">
                    <div class="anime-details">
                        <p><strong>Tür:</strong> ${anime.turler.join(', ')}</p>
                        <p><strong>Yayın Yılı:</strong> ${anime.yayinYili || 'Belirtilmemiş'}</p>
                        <p><strong>Yayın Durumu:</strong> ${anime.yayinDurumu || 'Devam Ediyor'}</p>
                    </div>
                    <div class="anime-info">
                        <h4>${anime.ad}</h4>
                    </div>
                </a>
            </div>
        </div>
    `;
}

function showList(type) {
    const likedList = document.getElementById('likedList');
    const followedList = document.getElementById('followedList');
    const buttons = document.querySelectorAll('.list-selector button');

    if (type === 'liked') {
        likedList.classList.remove('d-none');
        followedList.classList.add('d-none');
        buttons[0].classList.add('btn-primary');
        buttons[0].classList.remove('btn-secondary');
        buttons[1].classList.add('btn-secondary');
        buttons[1].classList.remove('btn-primary');
    } else {
        likedList.classList.add('d-none');
        followedList.classList.remove('d-none');
        buttons[1].classList.add('btn-primary');
        buttons[1].classList.remove('btn-secondary');
        buttons[0].classList.add('btn-secondary');
        buttons[0].classList.remove('btn-primary');
    }
}

// Profil resmi yükleme ve güncelleme
async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const userId = localStorage.getItem('userId');
    if (!userId) return;

    try {
        // Storage referansını al
        const storage = firebase.storage();
        const storageRef = storage.ref();
        const imageRef = storageRef.child(`profile-images/${userId}`);
        
        // Yükleme işlemi başladığında loading göster
        document.getElementById('profileImage').style.opacity = '0.5';
        
        // Resmi yükle
        await imageRef.put(file);
        
        // URL'i al
        const imageUrl = await imageRef.getDownloadURL();
        
        // Firestore'da kullanıcı dokümanını güncelle
        await firebase.firestore().collection('users').doc(userId).update({
            profileImage: imageUrl
        });

        // Profil resmini güncelle
        document.getElementById('profileImage').src = imageUrl;
        document.getElementById('profileImage').style.opacity = '1';
        
    } catch (error) {
        console.error('Resim yükleme hatası:', error);
        alert('Resim yüklenirken bir hata oluştu: ' + error.message);
        document.getElementById('profileImage').style.opacity = '1';
    }
}

// Profil düzenleme modunu aç/kapat
function toggleEditMode() {
    const form = document.getElementById('profileEditForm');
    form.classList.toggle('d-none');
}

// Profil güncelleme
async function updateProfile(e) {
    e.preventDefault();
    
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    const username = document.getElementById('editUsername').value;
    const password = document.getElementById('editPassword').value;

    try {
        const updateData = {
            userName: username
        };

        if (password) {
            updateData.password = password;
        }

        await db.collection('users').doc(userId).update(updateData);
        
        // Kullanıcı adını localStorage'da güncelle
        localStorage.setItem('userName', username);
        
        // UI'ı güncelle
        document.getElementById('userNameDisplay').textContent = username;
        toggleEditMode();
        alert('Profil başarıyla güncellendi');
        
    } catch (error) {
        console.error('Profil güncelleme hatası:', error);
        alert('Profil güncellenirken bir hata oluştu');
    }
}

// Şifre değiştirme işlevi
document.getElementById('passwordChangeForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    try {
        // Şifre doğrulamaları
        if (newPassword !== confirmPassword) {
            throw new Error('Yeni şifreler eşleşmiyor');
        }

        if (newPassword.length < 6) {
            throw new Error('Yeni şifre en az 6 karakter olmalıdır');
        }

        // Mevcut şifreyi kontrol et
        const userDoc = await db.collection('users').doc(userId).get();
        const userData = userDoc.data();

        if (userData.password !== currentPassword) {
            throw new Error('Mevcut şifre hatalı');
        }

        // Şifreyi güncelle
        await db.collection('users').doc(userId).update({
            password: newPassword
        });

        alert('Şifreniz başarıyla güncellendi');
        this.reset();

    } catch (error) {
        console.error('Şifre güncelleme hatası:', error);
        alert(error.message);
    }
});

// Kullanıcı adı düzenleme formunu göster/gizle
function toggleUsernameEdit() {
    const container = document.getElementById('usernameEditContainer');
    const newUsernameInput = document.getElementById('newUsername');
    const currentUsername = document.getElementById('userNameDisplay').textContent;
    
    container.classList.toggle('d-none');
    if (!container.classList.contains('d-none')) {
        newUsernameInput.value = currentUsername;
        newUsernameInput.focus();
    }
}

// Kullanıcı adını güncelle
async function updateUsername() {
    const userId = localStorage.getItem('userId');
    const newUsername = document.getElementById('newUsername').value.trim();
    
    if (!newUsername) {
        alert('Kullanıcı adı boş olamaz!');
        return;
    }

    try {
        // Firestore'da kullanıcı adını güncelle
        await db.collection('users').doc(userId).update({
            userName: newUsername
        });

        // LocalStorage'ı güncelle
        localStorage.setItem('userName', newUsername);

        // UI'ı güncelle
        document.getElementById('userNameDisplay').textContent = newUsername;
        document.getElementById('usernameEditContainer').classList.add('d-none');
        
        // Navbar'ı güncelle (auth.js'deki fonksiyonu çağır)
        if (typeof updateNavbarButtons === 'function') {
            updateNavbarButtons();
        }

        alert('Kullanıcı adı başarıyla güncellendi!');
    } catch (error) {
        console.error('Kullanıcı adı güncelleme hatası:', error);
        alert('Kullanıcı adı güncellenirken bir hata oluştu');
    }
}
