function fetchTexto(url) {
    return fetch(url).then(function (res) {
        if (!res.ok) throw new Error(url + " -> " + res.status);
        return res.text();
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
        return carregar("../../components/header.html", "phheader");
    }

    var legacyHeader = document.getElementById("header-placeholder");
    if (!legacyHeader) return Promise.resolve();

    return fetchTexto("../../components/header.html")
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
        return carregar("../../components/footer.html", "phfooter");
    }

    var legacyFooter = document.getElementById("footer-placeholder");
    if (!legacyFooter) return Promise.resolve();

    return fetchTexto("../../components/footer.html")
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
        return carregar("../../components/acesso.html", "phauth");
    }

    var legacyAuth = document.getElementById("authModal");
    if (!legacyAuth) return Promise.resolve();

    return fetchTexto("../../components/acesso.html")
        .then(function (html) {
            legacyAuth.outerHTML = html;
        })
        .catch(function (err) {
            console.error("Erro ao carregar acesso:", err);
        });
}

function carregarAcessibilidade() {
    if (document.getElementById("phacess")) {
        return carregar("../../components/acessibilidade.html", "phacess");
    }
    if (document.getElementById("acessibilidade-placeholder")) {
        return carregar("../../components/acessibilidade.html", "acessibilidade-placeholder");
    }
    return Promise.resolve();
}

// O loader vem primeiro, sozinho
if (document.getElementById("phloader")) {
    carregar("../../components/loader.html", "phloader").then(function () {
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

    document.dispatchEvent(new Event("componentsLoaded"));
});

// Rede de segurança: se algo falhar, o loader não prende o site
setTimeout(function () {
    var l = document.getElementById("phloader");
    if (l) l.classList.add("loader-hidden");
}, 8000);

// fetch('/components/loader.html')
//   .then(res => res.text())
//   .then(html => {
//     document.getElementById('hitboxe-loader').innerHTML = html;
//   });

// fetch('/components/header.html')
//   .then(res => res.text())
//   .then(html => {
//     document.getElementById('header-placeholder').innerHTML = html;
//   });

// fetch('/components/footer.html')
//   .then(res => res.text())
//   .then(html => {
//     document.getElementById('footer-placeholder').innerHTML = html;
//   });

// fetch('/components/acesso.html')
//   .then(res => res.text())
//   .then(html => {
//     document.getElementById('authModal').innerHTML = html;
//   });

// fetch('/components/header.html').then(res => res.text()).then(html => { document.getElementById('navbar-placeholder').innerHTML = html; });
// fetch('footer.html').then(res => res.text()).then(html => { document.getElementById('navbar-placeholder').innerHTML = html; });