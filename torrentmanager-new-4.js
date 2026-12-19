(function () {
'use strict';

// ==================== КОНСТАНТЫ ====================
const MANIFEST = {
    type: 'other',
    version: '2.8.0',
    author: '@lme_chat',
    name: 'Torrent Manager',
    description: 'qBittorrent Manager',
    component: 'lmetorrent',
    icon: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24"><path fill="currentColor" d="M13.684 23.94a12.013 12.013 0 0 0 9.599-7.79c-.118.044-.26.096-.432.147c-2 .59-3.404-.466-3.687-.649c-.283-.18-.587-.48-.643-.464c-.183 1.132-1.218 2.706-3.58 3.42c-1.295.391-2.687.4-3.681-.157l.328.822c.13.328.351.866.488 1.192c0 0 .858 2.044 1.608 3.48M2.723 7.153l3.54-.66c.323-.059.68.124.794.407l2.432 6.07c.332.633.399.773.615 1.043c0 0 1.68 2.398 4.24 1.812c1.726-.394 2.532-1.69 2.587-2.612c.057-.296-.032-.669-.185-1.016L13.832 5.61c-.117-.266.022-.527.306-.581l2.953-.55a.69.69 0 0 1 .706.376l3.227 6.91c.13.276.394.712.588.966c0 0 .671.964 1.747.78c.266 0 .569-.143.569-.143c.047-.43.072-.866.072-1.31c0-6.627-5.373-12-12.002-12C5.372.06 0 5.433 0 12.06c0 5.319 3.46 9.827 8.252 11.402a24.768 24.768 0 0 1-.919-2.121L2.298 7.808c-.111-.297.083-.59.425-.654"/></svg>`
};

const UPDATE_INTERVAL_MS = 5000;
const METADATA_CONCURRENCY = 3;
const TMDB_API_KEY = '4ef0d7355d9ffb5151e987764708ce96';
const PROXY_URL = 'https://lampame.v6.rocks?destination=';
const DEFAULT_POSTER = './img/img_load.svg';

// ==================== REGEX ====================
const REGEX = {
    EXTENSION: /\.[^/.]+$/,
    SEASON_RU: /([Сс]езон\s*\d+|[Сс]ерии|[Ээ]пизод|[Сс]ез\.?\s*\d*|[Сс]е?\.?\s*\d+)/g,
    SEASON_EN: /\b[Ss]\d{1,2}(?:[Ee]\d{1,3})?\b/g,
    QUALITY: /(1080p|720p|480p|4K|HDTV|WEB-DL|BluRay|DVD|RIP|x264|x265|AC3|DTS|AAC|DD\.?\s?\d\.?\d?)/gi,
    YEAR: /(19|20)\d{2}/g,
    BAD_CHARS: /[^\w\sа-яА-ЯёЁ0-9\-&:\']/g,
    BRACKETS: /[\[\]\(\)]/g,
    SPACES: /\s+/g,
    // Метка теперь может содержать сезон: tv/105136/season/2
    TMDB_LABEL: /^(tv|movie)\/\d+(?:\/season\/\d+)?$/,
    QUALITY_DISPLAY: /(?:PPV.)?[HP]DTV|(?:HD)?TC|[cC]am|(?:HD)?CAM|B[rR]Rip|WEBRip|WEB-Rip|WEB-DL|WEB|TS|(?:PPV )?WEB-?DL(?: DVDRip)?|H[dD]Rip|DVDRip|DVDRiP|DVDRIP|CamRip|W[EB]B[rR]ip|HDRIP|[Bb]lu[Rr]ay|DvDScr|hdtv/,
    // Паки нескольких сезонов: S01-S03, Сезон 1-3, 1-3 сезоны
    SEASON_RANGE: /\bS\d{1,2}\s*[-–—]\s*S?\d{1,2}|(?:сезоны?|сез\.?|seasons?)\s*\d{1,2}\s*[-–—+]\s*\d{1,2}|\d{1,2}\s*[-–—]\s*\d{1,2}\s*(?:сезон|сез)/i,
    SEASON_COMPLETE: /все\s+сезоны|complete|all\s+seasons/i
};

// ==================== ЯЗЫК ====================
function initLang() {
    Lampa.Lang.add({
        pathMovie: { ru: "Путь сохранения фильмов", en: "Path to save movies", uk: "Шлях збереження фільмів" },
        pathTV: { ru: "Путь сохранения сериалов", en: "Path to save TV shows", uk: "Шлях збереження серіалів" },
        tweak: { ru: "Tweak", en: "Tweak", uk: "Tweak", zh: "高级设置" },
        LMEProxy: { ru: "Прокси", en: "Proxy", uk: "Проксі", zh: "Proxy" },
        LMEProxyDescription: {
            en: "The proxy service from the LME project can help when connecting through external addresses.",
            ru: "Прокси сервис от проекта LME, может помочь при подключении через внешние адреса.",
            uk: "Проксі-сервіс від проєкту LME може допомогти при підключенні через зовнішні адреси."
        },
        clientNotClient: {
            en: "Either the client is not configured or the server is not responding",
            ru: "Или клиент не настроен или сервер не отвечает, узри консоль, возможно там найдешь ответ",
            uk: "Або клієнт не налаштований, або сервер не відповідає, перевір консоль"
        },
        somethingWentWrong: { en: "Something went wrong", ru: "Что-то пошло не так", uk: "Щось пішло не так" },
        resume: { en: "Resume", ru: "Возобновить", uk: "Відновити" },
        pause: { en: "Pause", ru: "Пауза", uk: "Пауза" },
        "delete": { en: "Delete", ru: "Удалить", uk: "Видалити" },
        fullDelete: { en: "Full delete", ru: "Полное удаление", uk: "Повне видалення" },
        actionSentSuccessfully: { en: "Action sent successfully", ru: "Действие успешно отправлено", uk: "Дію успішно надіслано" },
        actionReturnedError: { en: "Action returned an error", ru: "Действие вернуло ошибку", uk: "Дія повернула помилку" },
        openCard: { en: "Open", ru: "Открыть", uk: "Відкрити" },
        add_metadata: { en: "Add metadata", ru: "Добавить метаданные", uk: "Додати метадані" },
        add_metadata_all: { en: "Parse all", ru: "Парсить все", uk: "Парсити все" }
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

// Определение номера сезона из ОРИГИНАЛЬНОГО имени торрента (до очистки).
// Паки нескольких сезонов и полные сборки → null (главный постер сериала).
function detectSeason(name) {
    if (!name) return null;
    if (REGEX.SEASON_RANGE.test(name)) return null;
    if (REGEX.SEASON_COMPLETE.test(name)) return null;

    const m = name.match(/\bS(\d{1,2})(?:E\d{1,3})?\b/i)
        || name.match(/(?:сезон|сез\.?)\s*(\d{1,2})/i)
        || name.match(/\bseason\s*(\d{1,2})/i);

    return m ? parseInt(m[1], 10) : null;
}

function parseLabels(labels) {
    if (!labels) return null;
    const arr = (Array.isArray(labels) ? labels : String(labels).split(',')).map(l => String(l).trim());
    const match = arr.find(l => REGEX.TMDB_LABEL.test(l));
    if (!match) return null;
    const parts = match.split('/'); // ['tv','105136'] или ['tv','105136','season','2']
    return {
        method: parts[0],
        tID: parts[1],
        season: parts[2] === 'season' ? parts[3] : null,
        label: match
    };
}

// ==================== ПОСТЕРЫ TMDB ====================
const posterCache = new Map();      // label (включая сезон) -> готовый URL
const posterPromises = new Map();   // дедупликация одновременных запросов
const MAX_CACHE_SIZE = 100;

function cachePoster(label, url) {
    if (posterCache.size >= MAX_CACHE_SIZE) {
        const oldest = posterCache.keys().next().value;
        posterCache.delete(oldest);
    }
    posterCache.set(label, url);
    return url;
}

function getPosterFromLabels(labels) {
    const arr = (Array.isArray(labels) ? labels : String(labels || '').split(',')).map(l => String(l).trim());
    const label = arr.find(l => REGEX.TMDB_LABEL.test(l));

    if (!label) return Promise.resolve(DEFAULT_POSTER);
    if (posterCache.has(label)) return Promise.resolve(posterCache.get(label));
    if (posterPromises.has(label)) return posterPromises.get(label);

    const promise = fetchPosterByLabel(label).then(
        url => { posterPromises.delete(label); return cachePoster(label, url); },
        ()  => { posterPromises.delete(label); return cachePoster(label, DEFAULT_POSTER); }
    );
    posterPromises.set(label, promise);
    return promise;
}

async function fetchPosterByLabel(label) {
    const parts = label.split('/');
    const type = parts[0];
    const id = parts[1];
    const season = parts[2] === 'season' ? parts[3] : null;

    const useProxy = Lampa.Storage.field('lmetorrentproxyTMDB') === true;
    const proxy = useProxy ? PROXY_URL : '';
    const imgBase = proxy + 'https://image.tmdb.org/t/p/';
    const posterSize = Lampa.Storage.field('poster_size') || 'w200';

    const request = (path, lang) => new Promise((resolve, reject) => {
        $.ajax({
            url: `${proxy}https://api.themoviedb.org/3/${path}?api_key=${Lampa.TMDB.key()}&language=${lang}`,
            method: 'GET',
            timeout: 10000,
            headers: { 'x-requested-with': 'lme-plugins' },
            success: resolve,
            error: reject
        });
    });

    // Порядок попыток: постер сезона (ru → en) → главный постер сериала/фильма (ru → en).
    // Сезонные постеры часто есть только на английском, поэтому фолбэк обязателен.
    const paths = [];
    if (type === 'tv' && season !== null) paths.push(`tv/${id}/season/${season}`);
    paths.push(`${type}/${id}`);

    for (const path of paths) {
        for (const lang of ['ru-RU', 'en-US']) {
            try {
                const r = await request(path, lang);
                if (r && r.poster_path) return imgBase + posterSize + r.poster_path;
            } catch (e) { /* следующая попытка */ }
        }
    }
    return DEFAULT_POSTER;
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

function qbitRequest(path, options = {}) {
    const cfg = getQbitConfig();
    return new Promise((resolve, reject) => {
        $.ajax({
            url: `${cfg.proxy}${cfg.url}/api/v2/${path}`,
            method: options.method || 'GET',
            timeout: 15000,
            headers: getQbitHeaders(options.form ? 'application/x-www-form-urlencoded' : undefined),
            data: options.data,
            success: resolve,
            error: reject
        });
    });
}

const Qbittorrent = {
    async GetData() {
        const response = await qbitRequest('sync/maindata');
        if (!response || !response.torrents) return [];
        const torrents = Object.values(response.torrents);
        return Promise.all(torrents.map(async t => ({
            name: t.name,
            id: t.infohash_v1 || t.infohash_v2 || t.hash,
            size: t.size,
            state: t.state ? t.state.charAt(0).toUpperCase() + t.state.slice(1) : '',
            labels: t.tags || '',
            image: await getPosterFromLabels(t.tags),
            completed: t.progress || 0
        })));
    },

    async GetInfo() {
        const response = await qbitRequest('sync/maindata');
        return { space: response.server_state.free_space_on_disk };
    },

    async SendCommand(btn, torrent_data) {
        if (btn.action === 'parse' || btn.action === 'parse-all') {
            if (btn.action === 'parse-all') {
                Lampa.Bell.push({ text: 'Начинаю поиск метаданных для всех торрентов...' });
                const all = await Qbittorrent.GetData();
                const pending = [];
                let upgraded = 0;

                for (const t of all) {
                    const p = parseLabels(t.labels);
                    if (!p) { pending.push(t); continue; }
                    // Старая метка tv/id без сезона, а сезон читается из имени →
                    // дополняем метку сезоном БЕЗ повторного поиска в TMDB
                    if (p.method === 'tv' && p.season === null) {
                        const s = detectSeason(t.name);
                        if (s !== null) {
                            try {
                                await addLabelToTorrent(t.id, `${p.method}/${p.tID}/season/${s}`, t.labels);
                                upgraded++;
                            } catch (e) { /* ignore */ }
                        }
                    }
                }

                const ok = await processTorrentsBatch(pending);
                Lampa.Bell.push({ text: `Готово: ${ok}/${pending.length} новых, ${upgraded} меток дополнено сезоном` });
            } else {
                Lampa.Bell.push({ text: 'Поиск метаданных для: ' + torrent_data.name });
                await searchAndAddMetadata(torrent_data, true);
            }
            return;
        }

        let action = btn.action;
        if (action === 'resume' || action === 'pause') {
            const version = await qbitRequest('app/version');
            const vNum = parseFloat(String(version).replace(/[^\d.]/g, ''));
            if (vNum >= 5) action = action === 'resume' ? 'start' : 'stop';
        }

        await qbitRequest('torrents/' + action, {
            method: 'POST',
            form: true,
            data: { hashes: torrent_data.id, deleteFiles: btn.deleteFiles ? 'true' : '' }
        });
        Lampa.Bell.push({ text: Lampa.Lang.translate('actionSentSuccessfully') });
    },

    async SendTask(selectedTorrent, labels, dtype) {
        if (!selectedTorrent) return;
        await qbitRequest('torrents/add', {
            method: 'POST',
            form: true,
            data: {
                tags: labels,
                urls: selectedTorrent.MagnetUri || selectedTorrent.Link,
                category: Lampa.Storage.get("lmetorrentqBittorent" + dtype) || '',
                firstLastPiecePrio: Lampa.Storage.field("lmetorrentqBittorentfirstLastPiecePrio") ? "true" : "false",
                sequentialDownload: Lampa.Storage.field("lmetorrentqBittorentSequentialDownload") ? "true" : "false"
            }
        });
        Lampa.Bell.push({ text: Lampa.Lang.translate('actionSentSuccessfully') });
    }
};

// ==================== ПОИСК МЕТАДАННЫХ ====================
async function searchTMDB(query, lang = 'ru-RU') {
    const proxy = Lampa.Storage.field('lmetorrentproxyTMDB') === true ? PROXY_URL : '';
    const url = `${proxy}https://api.themoviedb.org/3/search/multi?query=${encodeURIComponent(query)}&api_key=${TMDB_API_KEY}&language=${lang}&include_adult=false`;
    return new Promise((resolve, reject) => {
        $.ajax({
            url, method: 'GET', timeout: 10000,
            headers: { 'x-requested-with': 'lme-plugins' },
            success: resolve, error: reject
        });
    });
}

function filterMedia(results) {
    return (results || []).filter(r => r.media_type === 'movie' || r.media_type === 'tv');
}

async function searchAndAddMetadata(torrentData, interactive = true) {
    const cleanName = cleanTorrentName(torrentData.name);
    if (!cleanName) return null;
    try {
        let results = filterMedia((await searchTMDB(cleanName)).results);
        if (!results.length) results = filterMedia((await searchTMDB(cleanName, 'en-US')).results);
        if (!results.length) {
            const noYear = cleanName.replace(REGEX.YEAR, '').trim();
            if (noYear && noYear !== cleanName) results = filterMedia((await searchTMDB(noYear)).results);
        }

        if (!results.length) {
            if (interactive) Lampa.Bell.push({ text: 'Не найдено результатов для: ' + cleanName });
            return null;
        }

        const media = (results.length === 1 || !interactive)
            ? results[0]
            : await showMediaSelection(results, torrentData);

        if (!media) return null;

        // Для сериалов определяем сезон из имени торрента и добавляем его в метку
        let label = `${media.media_type}/${media.id}`;
        if (media.media_type === 'tv') {
            const season = detectSeason(torrentData.name);
            if (season !== null) label += `/season/${season}`;
        }

        await addLabelToTorrent(torrentData.id, label, torrentData.labels);
        if (interactive) Lampa.Bell.push({ text: 'Добавлено: ' + (media.title || media.name) });
        return media;
    } catch (e) {
        console.error('TDM metadata error:', torrentData.name, e);
        return null;
    }
}

async function addLabelToTorrent(hash, label, oldLabels) {
    // Заменяем старую метку (в т.ч. старую tv/id без сезона на tv/id/season/N)
    const old = parseLabels(oldLabels);
    if (old && old.label !== label) {
        try {
            await qbitRequest('torrents/removeTags', {
                method: 'POST', form: true,
                data: { hashes: hash, tags: old.label }
            });
        } catch (e) { /* не критично */ }
    }
    return qbitRequest('torrents/addTags', {
        method: 'POST', form: true,
        data: { hashes: hash, tags: label }
    });
}

function showMediaSelection(results, torrentData) {
    return new Promise(resolve => {
        const imgProxy = Lampa.Storage.field('lmetorrentproxyTMDB') === true ? PROXY_URL : '';
        const items = results.slice(0, 5).map(m => {
            const title = m.title || m.name;
            const year = (m.release_date || m.first_air_date || '').substring(0, 4) || 'N/A';
            const type = m.media_type === 'movie' ? 'Movie' : 'TV Show';
            return {
                title: `${title} (${year}) - ${type}`,
                description: (m.overview || '').substring(0, 100),
                image: m.poster_path ? `${imgProxy}https://image.tmdb.org/t/p/w200${m.poster_path}` : DEFAULT_POSTER,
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
            searchAndAddMetadata(t, false)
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

    const stateEl = itemN.find('.lmetorrent_card__state');
    const progressEl = itemN.find('.lmetorrent_card__completed');
    const imgEl = itemN.find('.card__img');
    let currentImage = data.image;

    this.render = () => itemN;
    this.update = (newData) => {
        stateEl.text(newData.state);
        const progress = Number((newData.completed * 100).toFixed(2));
        itemN.attr("data-completed", progress);
        progressEl.text(progress + "%");
        if (newData.image && newData.image !== currentImage) {
            currentImage = newData.image;
            imgEl.attr('src', newData.image);
        }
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
                if (!items) return;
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
        if (updateInterval) clearInterval(updateInterval);
        network.clear();
        Lampa.Arrays.destroy(items);
        scroll.destroy();
        html.remove();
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
        this.isUpdating = false;
        this.listener = Lampa.Listener;
    }
    start() {
        this.interval = setInterval(() => this.update(), UPDATE_INTERVAL_MS);
        this.update();
    }
    stop() {
        if (this.interval) { clearInterval(this.interval); this.interval = null; }
    }
    async update() {
        if (this.isUpdating) return;
        this.isUpdating = true;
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
        finally { this.isUpdating = false; }
    }
    hasActiveDownloads() {
        return this.torrents.some(t =>
            t.state === 'Downloading' || t.state === 'ForcedDL' ||
            t.state === 'MetaDL' || t.state === 'CheckingDL'
        );
    }
    on(event, cb) { this.listener.follow(event, cb); }
}
const torrentStateManager = new TorrentStateManager();

// ==================== HEADER ICON ====================
class HeaderIconController {
    constructor(element) {
        this.element = element; // jQuery-объект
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
        this.element.css('color', event.active ? 'yellow' : 'limegreen');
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
                // Точное сравнение: 'tv/105136' или 'tv/105136/season/N',
                // без ложных срабатываний вроде tv/1051367
                const torrent = data.find(item => {
                    if (!item.labels) return false;
                    return String(item.labels).split(',').some(l => {
                        l = l.trim();
                        return l === searchLabel || l.startsWith(searchLabel + '/season/');
                    });
                });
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

                $button.on("hover:enter", () => {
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
                        onSelect: a => Qbittorrent.SendCommand(a, torrent).catch(err => {
                            console.error('TDM action error:', err);
                            Lampa.Bell.push({ text: Lampa.Lang.translate('actionReturnedError') });
                        })
                    });
                });

                e.object.activity.render().find('.full-start-new__buttons').append($button);
            } catch (err) {
                console.error('TDM torrentInfo error:', err);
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
        const isTV = !!(movie && movie.first_air_date);
        const dtype = isTV ? "TV" : "Movies";

        // Сразу вешаем метку с сезоном, если он читается из названия раздачи
        let labels = `${isTV ? 'tv' : 'movie'}/${(movie && movie.id) || ''}`;
        if (isTV) {
            const season = detectSeason(selectedTorrent.Title || selectedTorrent.title || selectedTorrent.name || '');
            if (season !== null) labels += `/season/${season}`;
        }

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
            onSelect: () => Qbittorrent.SendTask(selectedTorrent, labels, dtype).catch(err => {
                console.error('TDM send error:', err);
                Lampa.Bell.push({ text: Lampa.Lang.translate('actionReturnedError') });
            })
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
