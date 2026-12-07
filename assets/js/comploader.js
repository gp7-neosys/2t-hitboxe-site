// ===== 1. Descobrir a raiz do site a partir do próprio script =====
// Precisa ficar no topo: dentro de callbacks, currentScript vira null.
const SCRIPT_URL = document.currentScript.src;
const ROOT = new URL('../../', SCRIPT_URL); // js/ -> assets/ -> raiz
window.SITE_ROOT = ROOT.href;

// Monta a URL de um componente a partir da raiz do site
function urlComponente(arquivo) {
    return new URL("components/" + arquivo, ROOT).href;
}

// troca o marcador {{root}} pelo texto real da raiz
function fetchTexto(url) {
    return fetch(url)
        .then(function (res) {
            if (!res.ok) throw new Error(url + " -> " + res.status);
            return res.text();
        })
        .then(function (html) {
            return html.replaceAll("{{root}}", ROOT.href);
        });
}

function carregar(url, idDestino) {
    var el = document.getElementById(idDestino);
    if (!el) return Promise.resolve();

    return fetchTexto(url)
        .then(function (html) {
            el.innerHTML = html;
        })
        .catch(function (err) {
            console.error("Erro ao carregar componente:", err);
        });
}

function carregarHeader() {
    if (document.getElementById("phheader")) {
        return carregar(urlComponente("header.html"), "phheader");
    }

    var legacyHeader = document.getElementById("header-placeholder");
    if (!legacyHeader) return Promise.resolve();

    return fetchTexto(urlComponente("header.html"))
        .then(function (html) {
            var parent = legacyHeader.parentElement;
            if (parent && parent.tagName === "HEADER" && parent.classList.contains("header-section")) {
                parent.outerHTML = html;
            } else {
                legacyHeader.outerHTML = html;
            }
        })
        .catch(function (err) {
            console.error("Erro ao carregar header:", err);
        });
}

function carregarFooter() {
    if (document.getElementById("phfooter")) {
        return carregar(urlComponente("footer.html"), "phfooter");
    }

    var legacyFooter = document.getElementById("footer-placeholder");
    if (!legacyFooter) return Promise.resolve();

    return fetchTexto(urlComponente("footer.html"))
        .then(function (html) {
            if (document.querySelector(".gettouch-section")) {
                var tmp = document.createElement("div");
                tmp.innerHTML = html;
                var gt = tmp.querySelector(".gettouch-section");
                if (gt) gt.remove();
                legacyFooter.innerHTML = tmp.innerHTML;
            } else {
                legacyFooter.innerHTML = html;
            }
        })
        .catch(function (err) {
            console.error("Erro ao carregar footer:", err);
        });
}

function carregarAuth() {
    if (document.getElementById("phauth")) {
        return carregar(urlComponente("acesso.html"), "phauth");
    }

    var legacyAuth = document.getElementById("authModal");
    if (!legacyAuth) return Promise.resolve();

    return fetchTexto(urlComponente("acesso.html"))
        .then(function (html) {
            legacyAuth.outerHTML = html;
        })
        .catch(function (err) {
            console.error("Erro ao carregar acesso:", err);
        });
}

function carregarAcessibilidade() {
    if (document.getElementById("phacess")) {
        return carregar(urlComponente("acessibilidade.html"), "phacess");
    }
    if (document.getElementById("acessibilidade-placeholder")) {
        return carregar(urlComponente("acessibilidade.html"), "acessibilidade-placeholder");
    }
    return Promise.resolve();
}

// O loader vem primeiro, sozinho
if (document.getElementById("phloader")) {
    carregar(urlComponente("loader.html"), "phloader").then(function () {
        window.loaderIsReady = true;
        document.dispatchEvent(new Event("loaderReady"));
    });
}

// O resto carrega em paralelo
Promise.all([
    carregarHeader(),
    carregarFooter(),
    carregarAuth(),
    carregarAcessibilidade()
]).then(function () {
    // Header já está no DOM: agora é seguro ligar o menu mobile
    if (typeof initMobileMenu === "function") initMobileMenu();
    window.componentsAreReady = true;
    document.dispatchEvent(new Event("componentsLoaded"));
});

// Rede de segurança: se algo falhar, o loader não prende o site
setTimeout(function () {
    var l = document.getElementById("phloader");
    if (l) l.classList.add("loader-hidden");
}, 8000);
