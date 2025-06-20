function updateMetaTags(filters = {}) {
    const { genres, letter, search, sortType } = filters;
    
    // Build title
    let pageTitle = 'AniSeyir - ';
    let description = '';
    let keywords = 'anime izle, anime, manga, japonya, anime bölümleri';

    if (search) {
        pageTitle += `"${search}" Arama Sonuçları`;
        description = `${search} için anime arama sonuçları - AniSeyir'de en güncel anime içerikleri`;
        keywords += `, ${search}, ${search} anime`;
    } else if (genres && genres.length > 0) {
        const genreList = genres.join(', ');
        pageTitle += `${genreList} Türündeki Animeler`;
        description = `${genreList} kategorisindeki en iyi animeler - AniSeyir'de ücretsiz izle`;
        keywords += `, ${genres.join(', ')}`;
    } else if (letter && letter !== 'Tümü') {
        pageTitle += `"${letter}" Harfi ile Başlayan Animeler`;
        description = `${letter} harfi ile başlayan tüm animeler - AniSeyir'de animeleri keşfet`;
    } else {
        pageTitle += 'Tüm Animeler';
        description = 'En güncel anime izleme sitesi - Binlerce anime ve manga içeriği';
    }

    if (sortType) {
        const sortText = {
            'newest': '(En Yeni)',
            'oldest': '(En Eski)',
            'mostViewed': '(En Çok İzlenen)',
            'highestRated': '(En Yüksek Puanlı)'
        }[sortType];
        if (sortText) pageTitle += ` ${sortText}`;
    }

    // Update meta tags
    document.title = pageTitle;
    document.querySelector('meta[name="description"]').setAttribute('content', description);
    document.querySelector('meta[name="keywords"]').setAttribute('content', keywords);

    // Add Open Graph meta tags if they don't exist
    updateOrCreateMetaTag('og:title', pageTitle);
    updateOrCreateMetaTag('og:description', description);
    updateOrCreateMetaTag('og:type', 'website');
    updateOrCreateMetaTag('og:url', window.location.href);
    updateOrCreateMetaTag('og:site_name', 'AniSeyir');
}

function updateOrCreateMetaTag(property, content) {
    let metaTag = document.querySelector(`meta[property="${property}"]`);
    if (!metaTag) {
        metaTag = document.createElement('meta');
        metaTag.setAttribute('property', property);
        document.head.appendChild(metaTag);
    }
    metaTag.setAttribute('content', content);
}

// Observer to detect anime list changes
function setupAnimeListObserver() {
    const targetNode = document.querySelector('.row.g-2');
    if (!targetNode) return;

    const config = { childList: true };
    const callback = function(mutationsList, observer) {
        for (const mutation of mutationsList) {
            if (mutation.type === 'childList') {
                updateStructuredData();
            }
        }
    };

    const observer = new MutationObserver(callback);
    observer.observe(targetNode, config);
}

// Add structured data for better SEO
function updateStructuredData() {
    const animeItems = document.querySelectorAll('.anime-card');
    if (!animeItems.length) return;

    const itemListElement = Array.from(animeItems).map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
            "@type": "TVSeries",
            "name": item.querySelector('.card-title')?.textContent || '',
            "url": item.querySelector('a')?.href || ''
        }
    }));

    const structuredData = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "itemListElement": itemListElement
    };

    let scriptTag = document.querySelector('#anime-structured-data');
    if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'anime-structured-data';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(structuredData);
}

// Add new function for anime detail page
function updateAnimeDetailMeta(anime) {
    if (!anime) return;
    
    const pageTitle = `${anime.ad} | Türkçe Altyazılı HD - AniSeyir`;
    const description = anime.aciklama || `${anime.ad} animesini Türkçe altyazılı izle`;
    const keywords = `${anime.ad}, ${anime.turler.join(', ')}, anime izle, türkçe altyazı`;

    // Update basic meta tags
    document.title = pageTitle;
    document.querySelector('meta[name="description"]').setAttribute('content', description);
    document.querySelector('meta[name="keywords"]').setAttribute('content', keywords);

    // Update OpenGraph tags
    updateOrCreateMetaTag('og:title', pageTitle);
    updateOrCreateMetaTag('og:description', description);
    updateOrCreateMetaTag('og:type', 'video.tv_show');
    updateOrCreateMetaTag('og:image', anime.resim);
    updateOrCreateMetaTag('og:url', window.location.href);
}

// Add new function for watch page meta
function updateWatchPageMeta(anime, sezonNo, bolumNo, bolum) {
    if (!anime) return;
    
    // Create meta tags if they don't exist
    const metaTags = {
        'description': '',
        'keywords': ''
    };

    Object.keys(metaTags).forEach(name => {
        if (!document.querySelector(`meta[name="${name}"]`)) {
            const meta = document.createElement('meta');
            meta.setAttribute('name', name);
            document.head.appendChild(meta);
        }
    });
    
    const bolumBaslik = bolum?.baslik || `${bolumNo}. Bölüm`;
    const pageTitle = `${anime.ad} ${sezonNo}. Sezon ${bolumBaslik} İzle | AniSeyir`;
    const description = `${anime.ad} ${sezonNo}. Sezon ${bolumBaslik} Türkçe altyazılı izle. ${anime.aciklama?.slice(0, 150)}...`;
    const keywords = `${anime.ad}, ${anime.turler.join(', ')}, ${sezonNo}. sezon, ${bolumBaslik}, anime izle, türkçe altyazı`;

    // Update basic meta tags
    document.title = pageTitle;
    document.querySelector('meta[name="description"]').setAttribute('content', description);
    document.querySelector('meta[name="keywords"]').setAttribute('content', keywords);

    // Update OpenGraph tags
    updateOrCreateMetaTag('og:title', pageTitle);
    updateOrCreateMetaTag('og:description', description);
    updateOrCreateMetaTag('og:type', 'video.episode');
    updateOrCreateMetaTag('og:image', anime.resim);
    updateOrCreateMetaTag('og:url', window.location.href);
    
    // Add video series metadata
    updateOrCreateMetaTag('og:video:series', anime.ad);
    updateOrCreateMetaTag('og:video:season', sezonNo);
    updateOrCreateMetaTag('og:video:episode', bolumNo);

    // Add structured data for video episode
    const structuredData = {
        "@context": "https://schema.org",
        "@type": "TVEpisode",
        "name": bolumBaslik,
        "episodeNumber": bolumNo,
        "seasonNumber": sezonNo,
        "partOfSeries": {
            "@type": "TVSeries",
            "name": anime.ad,
            "image": anime.resim
        },
        "description": description,
        "thumbnailUrl": anime.resim,
        "genre": anime.turler
    };

    let scriptTag = document.querySelector('#anime-structured-data');
    if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'anime-structured-data';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(structuredData);
}

const siteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "AniSeyir",
    "url": "https://aniseyir.web.app",
    "alternateName": "AniSeyir - Anime İzleme Platformu",
    "description": "Hızlı ve basit arayüzle aradığın animei anında bul ve izle!",
    "potentialAction": {
        "@type": "SearchAction",
        "target": "https://aniseyir.web.app/animeler?search={search_term_string}",
        "query-input": "required name=search_term_string"
    }
};

let siteSchemaScript = document.querySelector('#site-schema');
if (!siteSchemaScript) {
    siteSchemaScript = document.createElement('script');
    siteSchemaScript.id = 'site-schema';
    siteSchemaScript.type = 'application/ld+json';
    document.head.appendChild(siteSchemaScript);
}
siteSchemaScript.textContent = JSON.stringify(siteSchema);


// Export functions for use in other files
window.animeMetaManager = {
    updateMetaTags,
    setupAnimeListObserver,
    updateAnimeDetailMeta,
    updateWatchPageMeta
};
