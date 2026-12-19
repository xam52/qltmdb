(function () {
'use strict';

// ==================== КОНСТАНТЫ ====================
const MANIFEST = {
    type: 'other',
    version: '2.7',
    author: '@lme_chat',
    name: 'Torrent Manager',
    description: 'qBittorrent Manager',
    component: 'lmetorrent',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24"><path fill="currentColor" d="M13.684 23.94a12.013 12.013 0 0 0 9.599-7.79c-.118.044-.26.096-.432.147c-2 .59-3.404-.466-3.687-.649c-.283-.18-.587-.48-.643-.464c-.183 1.132-1.218 2.706-3.58 3.42c-1.295.391-2.687.4-3.681-.157l.328.822c.13.328.351.866.488 1.192c0 0 .858 2.044 1.608 3.48M2.723 7.153l3.54-.66c.323-.059.68.124.794.407l2.432 6.07c.332.633.399.773.615 1.043c0 0 1.68 2.398 4.24 1.812c1.726-.394 2.532-1.69 2.587-2.612c.057-.296-.032-.669-.185-1.016L13.832 5.61c-.117-.266.022-.527.306-.581l2.953-.55a.69.69 0 0 1 .706.376l3.227 6.91c.13.276.394.712.588.966c0 0 .671.964 1.747.78c.266 0 .569-.143.569-.143c.047-.43.072-.866.072-1.31c0-6.627-5.373-12-12.002-12C5.372.06 0 5.433 0 12.06c0 5.319 3.46 9.827 8.252 11.402a24.768 24.768 0 0 1-.919-2.121L2.298 7.808c-.111-.297.083-.59.425-.654"/></svg>`
};

const CLIENT = 'qBittorent';
const UPDATE_INTERVAL_MS = 5000;
const METADATA_CONCURRENCY = 3;
const TMDB_API_KEY = '4ef0d7355d9ffb5151e987764708ce96';
const PROXY_URL = 'https://lampame.v6.rocks?destination=';
const DEFAULT_POSTER = './img/img_load.svg';
const DB_NAME = 'lme_torrentmanager';
const DB_VERSION = 4;

// ==================== ПРЕДВАРИТЕЛЬНО СКОМПИЛИРОВАННЫЕ REGEX ====================
const REGEX = {
    EXTENSION: /\.[^/.]+$/,
    SEASON_RU: /([Сс]езон\s*\d+|[Сс]ерии|[Ээ]пизод|[Сс]ез\.?\s*\d*|[Сс]е?\.?\s*\d+)/g,
    SEASON_EN: /([Ss](\d+)[Ee](\d+))/g,
    QUALITY: /(1080p|720p|480p|4K|HDTV|WEB-DL|BluRay|DVD|RIP|x264|x265|AC3|DTS|AAC|DD\.?\s?\d\.?\d?)/gi,
    YEAR: /(19|20)\d{2}/g,
    BAD_CHARS: /[^\w\sа-яА-ЯёЁ0-9\-&:\']/g,
    BRACKETS: /[\[\]\(\)]/g,
    SPACES: /\s+/g,
    TMDB_LABEL: /^(tv|movie)\/\d+$/,
    QUALITY_DISPLAY: /(?:PPV.)?[HP]DTV|(?:HD)?TC|[cC]am|(?:HD)?CAM|B[rR]Rip|WEBRip|WEB-Rip|WEB-DL|WEB|TS|(?:PPV )?WEB-?DL(?: DVDRip)?|H[dD]Rip|DVDRip|DVDRiP|DVDRIP|CamRip|W[EB]B[rR]ip|HDRIP|[Bb]lu[Rr]ay|DvDScr|hdtv/,
    MEDIA_EXT: /\.(mp4|mkv|avi|mov|webm|ts|m4v|mpg|mpeg)$/i
};

// ==================== ЯЗЫК ====================
function initLang() {
    Lampa.Lang.add({
        pathMovie: { ru: "Путь сохранения фильмов", en: "Path to save movies", uk: "Шлях збереження фільмів" },
        pathTV: { ru: "Путь сохранения сериалов", en: "Path to save TV shows", uk: "Шлях збереження серіалів" },
        universalAction: { ru: "Действие", en: "Action", uk: "Дія", zh: "行动" },
        openUniversal: { ru: "Открывать в клиенте", en: "Open in external client", uk: "Відкрити у застосунку", zh: "在外部客户端打开" },
        copyUniversal: { ru: "Копировать ссылку", en: "Copy link", uk: "Скопіювати посилання", zh: "复制到缓冲区" },
        tweak: { ru: "Tweak", en: "Tweak", uk: "Tweak", zh: "高级设置" },
        LMEProxy: { ru: "Прокси", en: "Proxy", uk: "Проксі", zh: "Proxy" },
        LMEProxyDescription: {
            en: "The proxy service from the LME project can help when connecting through external addresses.",
            ru: "Прокси сервис от проекта LME, может помочь при подключении через внешние адреса.",
            uk: "Проксі-сервіс від проєкту LME може допомогти при підключенні через зовнішні адреси."
        },
        AuthSuccess: { en: "Authentication successful", ru: "Аутентификация успешна", uk: "Аутентифікація успішна" },
        AuthDenied: { en: "Authentication denied", ru: "Аутентификация отклонена", uk: "Аутентифікацію відхилено" },
        clientNotClient: {
            en: "Either the client is not configured or the server is not responding",
            ru: "Или клиент не настроен или сервер не отвечает, узри консоль, возможно там найдешь ответ",
            uk: "Або клієнт не налаштований, або сервер не відповідає, перевір консоль"
        },
        somethingWentWrong: { en: "Something went wrong", ru: "Что-то пошло не так", uk: "Щось пішло не так" },
        actionWithTorrent: { en: "Action with torrent", ru: "Действие с торрентом", uk: "Дія з торрентом" },
        resume: { en: "Resume", ru: "Возобновить", uk: "Відновити" },
        pause: { en: "Pause", ru: "Пауза", uk: "Пауза" },
        "delete": { en: "Delete", ru: "Удалить", uk: "Видалити" },
        fullDelete: { en: "Full delete", ru: "Полное удаление", uk: "Повне видалення" },
        actionSentSuccessfully: { en: "Action sent successfully", ru: "Действие успешно отправлено", uk: "Дію успішно надіслано" },
        actionReturnedError: { en: "Action returned an error", ru: "Действие вернуло ошибку", uk: "Дія повернула помилку" },
        openCard: { en: "Open", ru: "Открыть", uk: "Відкрити" },
        add_metadata: { en: "Add metadata", ru: "Добавить метаданные", uk: "Додати метадані" },
        add_metadata_all: { en: "Parse all", ru: "Парсить все", uk: "Парсити все" },
        selectResult: { en: "Select result", ru: "Выберите результат", uk: "Виберіть результат" }
    });
}

// ==================== УТИЛИТЫ ====================
function cleanTorrentName(name) {
    if (!name) return '';
    let cleaned = name.replace(REGEX.EXTENSION, '');
    cleaned = cleaned
        .replace(REGEX.SEASON_RU, ' ')
        .replace(REGEX.SEASON_EN, ' ')
        .replace(REGEX.QUALITY, '')
        .replace(REGEX.SPACES, ' ')
        .trim();

    const yearMatch = cleaned.match(REGEX.YEAR);
    if (yearMatch) {
        const year = yearMatch[0];
        cleaned = cleaned.split(year)[0].trim() + ' ' + year;
    }

    cleaned = cleaned
        .replace(REGEX.BRACKETS, ' ')
        .replace(REGEX.BAD_CHARS, ' ')
        .replace(REGEX.SPACES, ' ')
        .trim();

    if (cleaned.length < 3) {
        cleaned = name.replace(REGEX.EXTENSION, '').replace(REGEX.BRACKETS, ' ').replace(REGEX.SPACES, ' ').trim();
    }
    return cleaned;
}

function textToImage(text) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const W = 400, H = 600;
    canvas.width = W; canvas.height = H;

    ctx.fillStyle = '#1a202c';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Разбиение текста на строки
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    for (const word of words) {
        const testLine = currentLine ? currentLine + ' ' + word : word;
        if (ctx.measureText(testLine).width > W - 40 && currentLine) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = testLine;
        }
    }
    if (currentLine) lines.push(currentLine);

    const lineHeight = 58;
    const startY = (H - lines.length * lineHeight) / 2 + lineHeight / 2;
    lines.forEach((line, i) => ctx.fillText(line, W / 2, startY + i * lineHeight));

    return canvas.toDataURL('image/png');
}

function parseLabels(labels) {
    if (!labels) return null;
    const arr = Array.isArray(labels) ? labels : labels.split(',');
    const match = arr.find(l => REGEX.TMDB_LABEL.test(l));
    if (!match) return null;
    const [method, tID] = match.split('/');
    return { method, tID };
}

// ==================== IndexedDB ====================
let dbPromise = null;

function initDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
        if (!Lampa.DB) {
            dbPromise = null;
            return reject(new Error('Lampa.DB is not defined'));
        }
        const tables = ['qbittorent_metadata'];
        const db = new Lampa.DB(DB_NAME, tables, DB_VERSION);
        db.openDatabase()
            .then(() => resolve(db))
            .catch(err => {
                dbPromise = null;
                reject(err);
            });
    });
    return dbPromise;
}

function getTableName() { return 'qbittorent_metadata'; }

async function saveMetadata(key, value) {
    const db = await initDB();
    return db.rewriteData(getTableName(), key, value);
}

async function getMetadata(key) {
    const db = await initDB();
    return db.getData(getTableName(), key) || null;
}

// ==================== ПОСТЕРЫ TMDB (самодостаточный блок) ====================
const posterCache = new Map();      // label -> готовый URL
const posterPromises = new Map();   // label -> Promise (дедупликация одновременных запросов)
const MAX_CACHE_SIZE = 100;
const DEFAULT_POSTER = './img/img_load.svg';

function cachePoster(label, url) {
    if (posterCache.size >= MAX_CACHE_SIZE) {
        const oldest = posterCache.keys().next().value;
        posterCache.delete(oldest);
    }
    posterCache.set(label, url);
    return url;
}

function getPosterFromLabels(labels) {
    const arr = (Array.isArray(labels) ? labels : String(labels || '').split(','))
        .map(l => String(l).trim());
    const label = arr.find(l => /^(tv|movie)\/\d+$/.test(l));

    if (!label) return Promise.resolve(DEFAULT_POSTER);
    if (posterCache.has(label)) return Promise.resolve(posterCache.get(label));
    if (posterPromises.has(label)) return posterPromises.get(label);

    // Никогда не реджектится — при любой ошибке отдаём дефолтную картинку,
    // чтобы Promise.all в GetData не падал целиком
    const promise = fetchPosterByLabel(label).then(
        url => { posterPromises.delete(label); return cachePoster(label, url); },
        ()  => { posterPromises.delete(label); return cachePoster(label, DEFAULT_POSTER); }
    );
    posterPromises.set(label, promise);
    return promise;
}

async function fetchPosterByLabel(label) {
    const [type, id] = label.split('/');
    const useProxy = Lampa.Storage.field('lmetorrentproxyTMDB') === true;
    const proxy = useProxy ? 'https://lampame.v6.rocks?destination=' : '';
    const imgBase = proxy + 'https://image.tmdb.org/t/p/';
    const posterSize = Lampa.Storage.field('poster_size') || 'w200';

    const request = lang => new Promise((resolve, reject) => {
        $.ajax({
            url: `${proxy}https://api.themoviedb.org/3/${type}/${id}?api_key=${Lampa.TMDB.key()}&language=${lang}`,
            method: 'GET',
            timeout: 10000,
            headers: { 'x-requested-with': 'lme-plugins' },
            success: resolve,
            error: reject
        });
    });

    // ВАЖНО: берём poster_path из деталей (/{type}/{id}), а не из /images —
    // в /images постеры сезонов лежат вперемешку, и первым может оказаться постер 2-го сезона
    let path = null;
    try { path = (await request('ru-RU')).poster_path; } catch (e) { /* пробуем en */ }
    if (!path) {
        try { path = (await request('en-US')).poster_path; } catch (e) { /* дефолт */ }
    }

    return path ? imgBase + posterSize + path : DEFAULT_POSTER;
}

// ==================== ИСПРАВЛЕННЫЕ ФУНКЦИИ ПОСТЕРОВ ====================

function getPosterFromLabels(labels) {
    return new Promise(function (resolve, reject) {
        var labelArray = Array.isArray(labels) ? labels : labels.split(',');
        var label = labelArray.find(function (label) {
            return /^(tv|movie)\/\d+$/.test(label);
        });
        if (!label) {
            return resolve('./img/img_load.svg');
        }
        if (posterCache.hasOwnProperty(label)) {
            return resolve(posterCache[label]);
        }
        var parts = label.split('/');
        var type = parts[0];
        var id = parts[1];
        var language = 'ru-RU';
        
        // ИСПРАВЛЕНИЕ: Запрашиваем основные данные (/{type}/{id}), а не все картинки (/{type}/{id}/images).
        // Эндпоинт /images возвращает постеры сезонов вперемешку, и первый элемент может быть постером 2-го сезона.
        // Эндпоинт деталей всегда возвращает официальный главный постер сериала/фильма.
        var directTMDBApi = `https://api.themoviedb.org/3/${type}/${id}?api_key=${Lampa.TMDB.key()}&language=${language}`;
        var directTMDBImage = "https://image.tmdb.org/t/p/";
        var proxyTMDBApi;
        var proxyTMDBImage;
        
        if (Lampa.Storage.field('lmetorrentproxyTMDB') == true) {
            proxyTMDBApi = `https://lampame.v6.rocks?destination=https://api.themoviedb.org/3/${type}/${id}?api_key=${Lampa.TMDB.key()}&language=${language}`;
            proxyTMDBImage = 'https://lampame.v6.rocks?destination=https://image.tmdb.org/t/p/';
        }
        
        $.ajax({
            url: Lampa.Storage.field('lmetorrentproxyTMDB') == true ? proxyTMDBApi : directTMDBApi,
            method: 'GET',
            headers: {
                "x-requested-with": "lme-plugins"
            },
            success: function success(response) {
                try {
                    // ИСПРАВЛЕНИЕ: Берем poster_path напрямую из ответа, а не response.posters[0]
                    var poster = response.poster_path;
                    if (!poster) {
                        // Если нет постера на русском, пробуем английский
                        var englishApi = Lampa.Storage.field('lmetorrentproxyTMDB') == true
                        ? `https://lampame.v6.rocks?destination=https://api.themoviedb.org/3/${type}/${id}?api_key=${Lampa.TMDB.key()}&language=en-US`
                        : `https://api.themoviedb.org/3/${type}/${id}?api_key=${Lampa.TMDB.key()}&language=en-US`;
                        
                        $.ajax({
                            url: englishApi,
                            method: 'GET',
                            headers: { "x-requested-with": "lme-plugins" },
                            success: function(englishResponse) {
                                processPosterResponse(englishResponse, label, resolve);
                            },
                            error: function() {
                                cacheDefaultPoster(label, resolve);
                            }
                        });
                    } else {
                        processPosterResponse(response, label, resolve);
                    }
                } catch (error) {
                    cacheDefaultPoster(label, resolve);
                }
            },
            error: function error(jqXHR, textStatus, errorThrown) {
                cacheDefaultPoster(label, resolve);
            }
        });
    });
}

// Вспомогательная функция для обработки ответа с постером
function processPosterResponse(response, label, resolve) {
    try {
        // ИСПРАВЛЕНИЕ: используем response.poster_path вместо response.posters[0]
        var poster = response.poster_path;
        if (poster) {
            var posterSize = Lampa.Storage.field('poster_size') || 'w200';
            var imageUrl;
            if (Lampa.Storage.field('lmetorrentproxyTMDB') == true) {
                imageUrl = 'https://lampame.v6.rocks?destination=https://image.tmdb.org/t/p/' + posterSize + poster;
            } else {
                imageUrl = 'https://image.tmdb.org/t/p/' + posterSize + poster;
            }
            
            // Сохраняем в кэш
            posterCache[label] = imageUrl;
            posterCacheKeys.push(label);
            if (posterCacheKeys.length > 100) {
                var oldestKey = posterCacheKeys.shift();
                delete posterCache[oldestKey];
            }
            console.log('Poster loaded and cached for:', label, imageUrl);
            resolve(imageUrl);
        } else {
            cacheDefaultPoster(label, resolve);
        }
    } catch (error) {
        cacheDefaultPoster(label, resolve);
    }
}

// ==================== qBITTORRENT API ====================
function getQbitConfig() {
    return {
        url: Lampa.Storage.field("lmetorrentqBittorentUrl"),
        proxy: Lampa.Storage.field("lmetorrentqBittorentProxy") === true ? PROXY_URL : ''
    };
}

function getQbitHeaders(type) {
    const headers = {};
    if (type) headers["Content-Type"] = type;
    if (Lampa.Storage.get("lmetorrentqBittorentKey")) {
        headers["set-cookie"] = Lampa.Storage.get("lmetorrentqBittorentKey");
    }
    if (Lampa.Storage.field('lmetorrentqBittorentProxy') === true) {
        headers["x-requested-with"] = 'lme-plugins';
    }
    return headers;
}

const Qbittorrent = {
    async GetData() {
        const cfg = getQbitConfig();
        const url = `${cfg.proxy}${cfg.url}/api/v2/sync/maindata`;
        const response = await new Promise((resolve, reject) => {
            $.ajax({ url, method: 'GET', headers: getQbitHeaders(), success: resolve, error: reject });
        });
        if (!response.torrents) return [];
        const torrents = Object.values(response.torrents);
        return Promise.all(torrents.map(async t => ({
            name: t.name,
            id: t.infohash_v1,
            size: t.size,
            state: t.state.charAt(0).toUpperCase() + t.state.slice(1),
            labels: t.tags,
            image: await getPosterFromLabels(t.tags),
            completed: t.progress
        })));
    },

    async GetInfo() {
        const cfg = getQbitConfig();
        const url = `${cfg.proxy}${cfg.url}/api/v2/sync/maindata`;
        const response = await new Promise((resolve, reject) => {
            $.ajax({ url, method: 'GET', headers: getQbitHeaders(), success: resolve, error: reject });
        });
        return { space: response.server_state.free_space_on_disk };
    },

    async SendCommand(btn, torrent_data) {
        // Обработка parse
        if (btn.action === 'parse' || btn.action === 'parse-all') {
            if (btn.action === 'parse-all') {
                Lampa.Bell.push({ text: 'Начинаю поиск метаданных для всех торрентов...' });
                const allTorrents = await Qbittorrent.GetData();
                await processTorrentsBatch(allTorrents);
                Lampa.Bell.push({ text: 'Поиск метаданных завершен' });
            } else {
                Lampa.Bell.push({ text: 'Поиск метаданных для: ' + torrent_data.name });
                await searchAndAddMetadata(torrent_data);
            }
            return;
        }

        const cfg = getQbitConfig();
        // Проверка версии
        const version = await new Promise((resolve, reject) => {
            $.ajax({
                url: `${cfg.proxy}${cfg.url}/api/v2/app/version`,
                method: 'GET', headers: getQbitHeaders(), success: resolve, error: reject
            });
        });
        const vNum = parseFloat(version.replace(/[^\d.]/g, ''));
        let action = btn.action;
        if (vNum >= 5) {
            if (action === 'resume') action = 'start';
            if (action === 'pause') action = 'stop';
        }

        await new Promise((resolve, reject) => {
            $.ajax({
                url: `${cfg.proxy}${cfg.url}/api/v2/torrents/${action}`,
                method: 'POST',
                headers: getQbitHeaders("application/x-www-form-urlencoded"),
                data: { hashes: torrent_data.id, deleteFiles: btn.deleteFiles ? "true" : "" },
                success: resolve, error: reject
            });
        });
        Lampa.Bell.push({ text: Lampa.Lang.translate('actionSentSuccessfully') });
    },

    async SendTask(selectedTorrent, labels, dtype) {
        if (!selectedTorrent) return;
        const cfg = getQbitConfig();
        await new Promise((resolve, reject) => {
            $.ajax({
                url: `${cfg.proxy}${cfg.url}/api/v2/torrents/add`,
                method: 'POST',
                headers: getQbitHeaders("application/x-www-form-urlencoded"),
                data: {
                    tags: labels,
                    urls: selectedTorrent.MagnetUri || selectedTorrent.Link,
                    category: Lampa.Storage.get("lmetorrentqBittorent" + dtype) || '',
                    firstLastPiecePrio: Lampa.Storage.field("lmetorrentqBittorentfirstLastPiecePrio") ? "true" : "false",
                    sequentialDownload: Lampa.Storage.field("lmetorrentqBittorentSequentialDownload") ? "true" : "false"
                },
                success: resolve, error: reject
            });
        });
        Lampa.Bell.push({ text: Lampa.Lang.translate('actionSentSuccessfully') });
    }
};

// ==================== ПОИСК МЕТАДАННЫХ ====================
async function searchTMDB(query, lang = 'ru-RU') {
    const url = `https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}&api_key=${TMDB_API_KEY}&language=${lang}&include_adult=false`;
    return new Promise((resolve, reject) => {
        $.ajax({ url, method: 'GET', timeout: 10000, success: resolve, error: reject });
    });
}

async function searchAndAddMetadata(torrentData) {
    const cleanName = cleanTorrentName(torrentData.name);
    try {
        let response = await searchTMDB(cleanName);
        let results = response.results || [];

        if (results.length === 0) {
            response = await searchTMDB(cleanName, 'en-US');
            results = response.results || [];
        }
        if (results.length === 0) {
            const noYear = cleanName.replace(/(19|20)\d{2}/g, '').trim();
            if (noYear !== cleanName) {
                response = await searchTMDB(noYear);
                results = response.results || [];
            }
        }
        if (results.length === 0) {
            Lampa.Bell.push({ text: 'Не найдено результатов для: ' + cleanName });
            return null;
        }

        let media;
        if (results.length === 1) {
            media = results[0];
        } else {
            media = await showMediaSelection(results, torrentData);
        }

        if (media) {
            const label = media.media_type + '/' + media.id;
            await addLabelToTorrent(torrentData.id, label);
            Lampa.Bell.push({ text: 'Добавлено: ' + (media.title || media.name) });
            return media;
        }
    } catch (e) {
        console.error('TDM metadata error:', e);
    }
    return null;
}

async function addLabelToTorrent(hash, label) {
    const cfg = getQbitConfig();
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${cfg.proxy}${cfg.url}/api/v2/torrents/addTags`,
            method: 'POST',
            headers: getQbitHeaders("application/x-www-form-urlencoded"),
            data: { hashes: hash, tags: label },
            success: resolve, error: reject
        });
    });
}

function showMediaSelection(results, torrentData) {
    return new Promise(resolve => {
        const items = results.slice(0, 5).map(m => {
            const title = m.title || m.name;
            const year = (m.release_date || m.first_air_date || '').substring(0, 4) || 'N/A';
            const type = m.media_type === 'movie' ? 'Movie' : 'TV Show';
            return {
                title: `${title} (${year}) - ${type}`,
                description: (m.overview || '').substring(0, 100),
                image: m.poster_path ? `https://image.tmdb.org/t/p/w200${m.poster_path}` : DEFAULT_POSTER,
                media: m
            };
        });
        items.push({ title: 'Пропустить', description: 'Не добавлять метаданные', image: DEFAULT_POSTER, media: null });

        Lampa.Select.show({
            title: 'Выберите название для: ' + torrentData.name,
            items,
            onSelect: item => resolve(item.media),
            onBack: () => resolve(null)
        });
    });
}

async function processTorrentsBatch(torrents) {
    let success = 0;
    for (let i = 0; i < torrents.length; i += METADATA_CONCURRENCY) {
        const batch = torrents.slice(i, i + METADATA_CONCURRENCY);
        await Promise.all(batch.map(t =>
            searchAndAddMetadata(t)
                .then(m => { if (m) success++; })
                .catch(() => {})
        ));
    }
    return success;
}

// ==================== UI КОМПОНЕНТЫ ====================
function Item(data) {
    this.id = data.id;
    const qualityMatch = data.name.match(REGEX.QUALITY_DISPLAY);
    const quality = qualityMatch ? qualityMatch.toString().replace(/[ .()]/g, '') : '';

    const itemN = Lampa.Template.get('lmetorrent_item__card', {
        title: data.name,
        size: Lampa.Utils.bytesToSize(data.size, 0),
        state: data.state,
        "data-completed": Number((data.completed * 100).toFixed(2)),
        completed: Number((data.completed * 100).toFixed(2)) + "%",
        image: data.image,
        quality
    });

    // Кэшируем ссылки на DOM-элементы
    const stateEl = itemN.find('.lmetorrent_card__state');
    const progressEl = itemN.find('.lmetorrent_card__completed');

    this.render = () => itemN;
    this.update = (newData) => {
        stateEl.text(newData.state);
        const progress = Number((newData.completed * 100).toFixed(2));
        itemN.attr("data-completed", progress);
        progressEl.text(progress + "%");
    };
    this.destroy = () => itemN.remove();
}

function Header(data) {
    const item = Lampa.Template.get("lmetorrent_header", {
        space: Lampa.Utils.bytesToSize(data.space, 0)
    });
    this.render = () => item;
    this.destroy = () => item.remove();
}

// ==================== ГЛАВНЫЙ КОМПОНЕНТ ====================
function Component() {
    const network = new Lampa.Reguest();
    let updateInterval;
    let items = [];
    let active, last;

    const scroll = new Lampa.Scroll({ mask: true, over: true, step: 250 });
    const html = $("<div class='lmetorrent-module'></div>");
    const head = $("<div class='lmetorrent-head'></div>");
    const body = $('<div class="lmetorrent-catalog--list category-full"></div>');

    this.create = async function () {
        this.activity.loader(true);
        try {
            const [data, info] = await Promise.all([Qbittorrent.GetData(), Qbittorrent.GetInfo()]);
            this.build({ data, info });
        } catch (e) {
            this.showError(e);
        }
        return this.render();
    };

    this.showError = function () {
        scroll.append(body);
        html.append(scroll.render());
        body.append(`<div class="lmetorrent-error_body">
            <div>${Lampa.Lang.translate('somethingWentWrong')}</div>
            <div class="lmetorrent-error_result">${Lampa.Lang.translate('clientNotClient')}</div>
        </div>`);
        this.activity.loader(false);
        this.activity.toggle();
    };

    this.build = function (result) {
        scroll.minus();
        if (result.info) this.renderHeader(result.info);
        if (result.data) this.renderTorrentList(result.data);
        scroll.append(head);
        scroll.append(body);
        html.append(scroll.render());
        this.activity.loader(false);
        this.activity.toggle();
        startAutoUpdate();
    };

    this.renderHeader = function (data) {
        const item = new Header(data);
        item.render().on("hover:focus", () => {
            last = item.render()[0];
            active = items.indexOf(item);
            scroll.update(items[active].render(), true);
        }).on("hover:enter", () => {
            Lampa.Activity.replace({
                url: "", title: "QBITTORRENT Manager",
                component: "lmetorrentPanel", page: 1
            });
            Lampa.Bell.push({ text: "Reloaded" });
        });
        head.append(item.render());
        items.push(item);
    };

    this.renderTorrentList = function (torrents) {
        torrents.forEach(td => {
            const item = new Item(td);
            item.render()
                .on("hover:focus", () => {
                    last = item.render()[0];
                    active = items.indexOf(item);
                    scroll.update(items[active].render(), true);
                })
                .on("hover:enter", () => showTorrentMenu(td, torrents));
            body.append(item.render());
            items.push(item);
        });
    };

    function startAutoUpdate() {
        let isUpdating = false;
        updateInterval = setInterval(async () => {
            if (isUpdating) return;
            isUpdating = true;
            try {
                const result = await Qbittorrent.GetData();
                result.forEach(nt => {
                    const item = items.find(i => i.id === nt.id);
                    if (item) item.update(nt);
                });
            } catch (e) {
                console.error('TDM auto-update error:', e);
            } finally {
                isUpdating = false;
            }
        }, UPDATE_INTERVAL_MS);
    }

    this.back = () => Lampa.Activity.backward();
    this.background = () => Lampa.Background.immediately("");

    this.start = function () {
        if (Lampa.Activity.active().activity !== this.activity) return;
        this.background();
        Lampa.Controller.add("content", {
            toggle: () => {
                Lampa.Controller.collectionSet(scroll.render());
                Lampa.Controller.collectionFocus(last || false, scroll.render());
            },
            left: () => Navigator.canmove("left") ? Navigator.move("left") : Lampa.Controller.toggle("menu"),
            right: () => Navigator.move("right"),
            up: () => Navigator.canmove("up") ? Navigator.move("up") : Lampa.Controller.toggle("head"),
            down: () => Navigator.canmove("down") && Navigator.move("down"),
            back: this.back
        });
        Lampa.Controller.toggle("content");
    };

    this.pause = () => {};
    this.stop = () => {};
    this.render = () => html;

    this.destroy = () => {
        network.clear();
        Lampa.Arrays.destroy(items);
        scroll.destroy();
        html.remove();
        if (updateInterval) clearInterval(updateInterval);
        items = null;
    };
}

// ==================== МЕНЮ ТОРРЕНТА ====================
function showTorrentMenu(torrentData, allTorrents) {
    const enabled = Lampa.Controller.enabled().name;
    const hasMetadata = (torrentData.tmdb_id && torrentData.media_type) || parseLabels(torrentData.labels);

    const menuItems = [
        { title: Lampa.Lang.translate('resume'), action: 'resume' },
        { title: Lampa.Lang.translate('pause'), action: 'pause' },
        { title: Lampa.Lang.translate('delete'), action: 'delete' },
        ...(hasMetadata ? [{ title: Lampa.Lang.translate('openCard'), action: 'card' }] : []),
        { title: Lampa.Lang.translate('add_metadata'), action: 'parse' },
        { title: Lampa.Lang.translate('add_metadata_all'), action: 'parse-all' },
        { title: Lampa.Lang.translate('fullDelete'), action: 'delete', deleteFiles: true }
    ];

    Lampa.Select.show({
        title: torrentData.name,
        items: menuItems,
        onBack: () => {
            const cur = Lampa.Controller.enabled();
            if (cur && cur.name !== enabled) Lampa.Controller.toggle(enabled);
            else Lampa.Controller.toggle('menu');
        },
        onSelect: action => handleTorrentAction(action, torrentData, allTorrents)
    });
}

async function handleTorrentAction(action, torrentData, allTorrents) {
    if (action.action === 'card') {
        const cardInfo = (torrentData.tmdb_id && torrentData.media_type)
            ? { tID: torrentData.tmdb_id, method: torrentData.media_type }
            : parseLabels(torrentData.labels);
        if (cardInfo) {
            Lampa.Activity.push({
                url: '', component: 'full', id: cardInfo.tID,
                method: cardInfo.method, source: Lampa.Storage.field('source') || 'tmdb'
            });
        } else {
            Lampa.Bell.push({ text: 'No metadata available' });
        }
        return;
    }
    try {
        await Qbittorrent.SendCommand(action, torrentData);
    } catch (e) {
        console.error('TDM action error:', e);
        Lampa.Bell.push({ text: Lampa.Lang.translate('actionReturnedError') });
    }
}

// ==================== TORRENT STATE MANAGER ====================
class TorrentStateManager {
    constructor() {
        this.torrents = [];
        this.interval = null;
        this.listener = Lampa.Listener;
    }
    start() {
        this.interval = setInterval(() => this.update(), 5000);
        this.update();
    }
    stop() {
        if (this.interval) { clearInterval(this.interval); this.interval = null; }
    }
    async update() {
        try {
            const newTorrents = await Qbittorrent.GetData();
            if (!newTorrents) return;
            const before = this.hasActiveDownloads();
            this.torrents = newTorrents;
            this.listener.send('torrents:updated', { torrents: this.torrents });
            const after = this.hasActiveDownloads();
            if (before !== after) {
                this.listener.send('torrents:status_changed', { active: after });
            }
        } catch (e) { /* ignore */ }
    }
    hasActiveDownloads() {
        return this.torrents.some(t =>
            t.state === 'Downloading' || t.state === 'checking' || t.state === 'Downloading'
        );
    }
    on(event, cb) { this.listener.follow(event, cb); }
}
const torrentStateManager = new TorrentStateManager();

// ==================== HEADER ICON ====================
class HeaderIconController {
    constructor(element) {
        this.element = element;
        this.element.on('hover:enter', () => this.showSidebar());
        torrentStateManager.on('torrents:status_changed', e => this.updateColor(e));
    }
    showSidebar() {
        const active = torrentStateManager.torrents.filter(t => t.completed !== 1).length;
        const items = [
            {
                title: "QBITTORRENT Manager",
                onSelect: () => Lampa.Activity.push({
                    url: '', title: "QBITTORRENT Manager",
                    component: 'lmetorrentPanel', page: 1
                })
            },
            ...torrentStateManager.torrents.map(t => ({
                title: `${t.name} (${Math.round((t.completed || 0) * 100)}%)`,
                torrent: t,
                onSelect: () => showTorrentMenu(t, torrentStateManager.torrents)
            }))
        ];
        Lampa.Select.show({
            title: `Torrents (${active}/${torrentStateManager.torrents.length})`,
            items,
            onBack: () => Lampa.Controller.toggle('content')
        });
    }
    updateColor(event) {
        this.element.style.color = event.active ? 'yellow' : 'limegreen';
    }
}

function createHeaderIcon() {
    const el = document.createElement('div');
    el.innerHTML = `<div class="head__action selector torrent-manager-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4L12 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M16 10L12 14L8 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M4 18H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
    </div>`;
    return el.firstElementChild;
}

// ==================== НАСТРОЙКИ ====================
function addSetting(name, type, field, options = {}) {
    Lampa.SettingsApi.addParam({
        component: MANIFEST.component,
        param: {
            name: MANIFEST.component + name,
            type,
            default: options.default ?? (type === 'trigger' ? false : ''),
            placeholder: options.placeholder || '',
            values: options.values || '',
            ...(options.description && { description: options.description })
        },
        field: { name: field, ...(options.description && { description: options.description }) },
        onRender: options.onRender || (() => {}),
        onChange: options.onChange || (() => Lampa.Settings.update())
    });
}

const isQbit = () => Lampa.Storage.field(MANIFEST.component + 'Select') === 'qBittorent';
const isQbitTweak = () => isQbit() && Lampa.Storage.field(MANIFEST.component + 'qBittorentTweak') === true;

function initSettings() {
    Lampa.SettingsApi.addComponent({
        component: MANIFEST.component,
        name: MANIFEST.name,
        icon: MANIFEST.icon
    });

    Lampa.SettingsApi.addParam({
        component: MANIFEST.component,
        param: {
            name: MANIFEST.component + 'Select',
            type: 'select',
            default: 'qBittorent',
            values: { qBittorent: "qBittorent" }
        },
        field: { name: "Выбор клиента" },
        onChange: () => Lampa.Settings.update()
    });

    addSetting('proxyTMDB', 'trigger', 'Proxy TMDB posters', {
        default: 'false',
        values: { "true": Lampa.Lang.translate('true'), "false": Lampa.Lang.translate('false') }
    });

    addSetting('qBittorentUrl', 'input', 'Address', { onRender: item => isQbit() ? item.show() : item.hide() });
    addSetting('qBittorentTweak', 'trigger', Lampa.Lang.translate('tweak'), { onRender: item => isQbit() ? item.show() : item.hide() });
    addSetting('qBittorentSequentialDownload', 'trigger', 'Sequential Download', { onRender: item => isQbitTweak() ? item.show() : item.hide() });
    addSetting('qBittorentfirstLastPiecePrio', 'trigger', 'Prioritize first/last piece', { onRender: item => isQbitTweak() ? item.show() : item.hide() });
    addSetting('qBittorentProxy', 'trigger', Lampa.Lang.translate('LMEProxy'), {
        description: Lampa.Lang.translate('LMEProxyDescription'),
        onRender: item => isQbitTweak() ? item.show() : item.hide()
    });
    addSetting('qBittorentMovies', 'input', Lampa.Lang.translate('pathMovie'), { onRender: item => isQbitTweak() ? item.show() : item.hide() });
    addSetting('qBittorentTV', 'input', Lampa.Lang.translate('pathTV'), { onRender: item => isQbitTweak() ? item.show() : item.hide() });
}

// ==================== TORRENT INFO В КАРТОЧКЕ ====================
function torrentInfo() {
    Lampa.Listener.follow('full', e => {
        if (e.type !== 'complite') return;
        setTimeout(async () => {
            try {
                const data = await Qbittorrent.GetData();
                const searchLabel = `${e.object.method}/${e.object.id}`;
                const torrent = data.find(item => item.labels && item.labels.includes(searchLabel));
                if (!torrent) return;

                const stateText = torrent.completed > 0
                    ? `${torrent.state} - ${Number((torrent.completed * 100).toFixed(2))}%`
                    : torrent.state;

                const $button = $(`<div class="full-start__button selector button--lme_torrent">
                    <svg fill="currentColor" version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 588.601 588.6" xml:space="preserve">
                        <path d="M168.405,288.048c-3.019,0.084-4.936,0.419-5.864,0.728v20.174l5.632-0.059c6.463-0.078,10.558-4.35,10.558-10.768 C178.73,291.017,174.636,287.869,168.405,288.048z"></path>
                        <path d="M539.568,49.201h-178.2c-0.786,0-1.561,0.074-2.347,0.124V0L11.228,46.419v494.562L359.032,588.6v-50.814 c0.78,0.053,1.55,0.115,2.341,0.115h178.2c20.852,0,37.8-16.959,37.8-37.8v-413.1C577.368,66.161,560.425,49.201,539.568,49.201z"></path>
                    </svg>
                    <span>${stateText}</span>
                </div>`);

                $button.on("hover:enter", async () => {
                    const enabled = Lampa.Controller.enabled().name;
                    const menu = [
                        { title: Lampa.Lang.translate('resume'), action: 'resume' },
                        { title: Lampa.Lang.translate('pause'), action: 'pause' },
                        { title: Lampa.Lang.translate('delete'), action: 'delete' },
                        { title: Lampa.Lang.translate('fullDelete'), action: 'delete', deleteFiles: true }
                    ];
                    Lampa.Select.show({
                        title: stateText, items: menu,
                        onBack: () => {
                            const cur = Lampa.Controller.enabled();
                            if (cur && cur.name !== enabled) Lampa.Controller.toggle(enabled);
                            else Lampa.Controller.toggle('menu');
                        },
                        onSelect: a => Qbittorrent.SendCommand(a, torrent)
                    });
                });

                e.object.activity.render().find('.full-start-new__buttons').append($button);
            } catch (e) {
                console.error('TDM torrentInfo error:', e);
            }
        }, 100);
    });
}

// ==================== SEND (ИНТЕГРАЦИЯ С ТОРРЕНТАМИ) ====================
function initSend() {
    Lampa.Listener.follow('torrent', e => {
        if (e.type !== 'onlong') return;
        const selectedTorrent = e.element;
        const movie = Lampa.Activity.active().movie;
        const labels = `${movie?.first_air_date ? 'tv' : 'movie'}/${movie?.id || ''}`;
        const dtype = movie?.first_air_date ? "TV" : "Movies";

        e.menu.push({
            title: `<div class="btnTDdownload wait">
                <svg class="btnTDdownload" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8.5 7L8.5 14M8.5 14L11 11M8.5 14L6 11" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M15.5 7L15.5 14M15.5 14L18 11M15.5 14L13 11" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M18 17H12H6" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
                    <path d="M2 12C2 7.28595 2 4.92893 3.46447 3.46447C4.92893 2 7.28595 2 12 2C16.714 2 19.0711 2 20.5355 3.46447C22 4.92893 22 7.28595 22 12C22 16.714 22 19.0711 20.5355 20.5355C19.0711 22 16.714 22 12 22C7.28595 22 4.92893 22 3.46447 20.5355C2 19.0711 2 16.714 2 12Z" stroke="#ffffff" stroke-width="1.5"/>
                </svg>
                qBittorrent
            </div>`,
            onSelect: () => Qbittorrent.SendTask(selectedTorrent, labels, dtype)
        });
    });
}

// ==================== ШАБЛОНЫ ====================
function registerTemplates() {
    Lampa.Template.add('lmemStyle', `<style>
.btnTDdownload{display:flex;align-items:center}
svg.btnTDdownload{width:36px;height:36px;margin-right:5%}
.lmetorrent-error_body{display:flex;align-items:center;justify-content:center;text-align:center}
.lmetorrent-error_body .lmetorrent-error_result{margin-top:2em}
.lmetorrent-head{display:flex;justify-content:space-between;align-items:center;padding:0 2%;margin:0 2% 2%}
.lmetorrent-header__space{margin-left:auto}
.lmetorrent-catalog--list.category-full{margin-left:2%;display:flex;justify-content:flex-start;flex-wrap:wrap}
.lmetorrent_card__completed{position:absolute;right:0;bottom:0;font-size:.8em;border-radius:.3em;padding:.4em;text-align:center;font-weight:bold;background-color:var(--background-color);color:var(--text-color)}
.lmetorrent_card__completed[data-completed]:nth-child(n):nth-last-child(n+51){--background-color:#fcc;--text-color:#900}
.lmetorrent_card__completed[data-completed]:nth-child(n+51):nth-last-child(n+2){--background-color:#ffc;--text-color:#990}
.lmetorrent_card__completed[data-completed='100']{--background-color:#cfc;--text-color:#090}
.lmetorrent_card__state{left:0;top:0}
.lmetorrent_card__size{left:0;bottom:0}
.lmetorrent_card__size,.lmetorrent_card__state{position:absolute;padding:.4em;background:#fff;color:#000;font-size:.8em;border-radius:.3em}
.lmetorrent-item{margin-right:.5em;margin-bottom:1em;width:13%;flex-shrink:0;border:solid .01em #fff;border-radius:.8em}
.lmetorrent-item.focus{border:solid .26em #fff}
.lmetorrent-item__name{font-size:1.1em;margin-top:.8em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media screen and (max-width:580px){.lmetorrent-item{width:21%}}
@media screen and (max-width:385px){.lmetorrent-item__name{display:none}}
.torrent-manager-icon{--icon-status-color:limegreen;color:var(--icon-status-color)}
</style>`);

    Lampa.Template.add('lmetorrent_header', `<div class="lmetorrent-header__data lmetorrent-header__update simple-button selector">Update</div>
<div class="lmetorrent-header__data lmetorrent-header__space">Free space: {space}</div>`);

    Lampa.Template.add('lmetorrent_item__card', `<div class="card card--category selector layer--visible layer--render">
<div class="card__view">
<img src="{image}" alt="{title}" class="card__img">
<div class="card__icons"><div class="card__icons-inner"></div></div>
<div class="lmetorrent_card__state">{state}</div>
<div class="lmetorrent_card__size">{size}</div>
<div class="lmetorrent_card__completed" data-completed="{data-completed}">{completed}</div>
</div>
</div>`);
}

// ==================== ИНИЦИАЛИЗАЦИЯ ====================
function initializePlugin() {
    try {
        initLang();
        registerTemplates();
        Lampa.Component.add('lmetorrentPanel', Component);
        Lampa.Manifest.plugins = MANIFEST;

        torrentInfo();
        const button = $(`<li class="menu__item selector">
            <div class="menu__ico">${MANIFEST.icon}</div>
            <div class="menu__text">${MANIFEST.name}</div>
        </li>`);
        button.on('hover:enter', () => {
            Lampa.Activity.push({
                url: '', title: "QBITTORRENT Manager",
                component: 'lmetorrentPanel', page: 1
            });
        });
        $('.menu .menu__list').eq(0).append(button);
        $('body').append(Lampa.Template.get('lmemStyle', {}, true));

        initSettings();
        initSend();

        const iconElement = createHeaderIcon();
        $(Lampa.Head.render()).find('.open--search').after(iconElement);
        new HeaderIconController($(iconElement));

        torrentStateManager.start();
    } catch (e) {
        console.error('TDM init error:', e);
    }
}

function startPlugin() {
    window.plugin_lmetorrent_ready = true;
    if (window.appready) initializePlugin();
    else Lampa.Listener.follow('app', e => {
        if (e.type === 'ready') initializePlugin();
    });
}

if (!window.plugin_lmetorrent_ready) startPlugin();

})();
