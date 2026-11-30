function carregar(url, idDestino) {
    return fetch(url)
        .then(function (res) {
            if (!res.ok) throw new Error(url + " -> " + res.status);
            return res.text();
        })
        .then(function (html) {
            var el = document.getElementById(idDestino);
            if (el) el.innerHTML = html;
        })
        .catch(function (err) {
            console.error("Erro ao carregar componente:", err);
        });
}

// O loader vem primeiro, sozinho
carregar("/components/loader.html", "phloader").then(function () {
    document.dispatchEvent(new Event("loaderReady"));
});

// O resto carrega em paralelo
Promise.all([
    carregar("/components/header.html", "phheader"),
    carregar("/components/footer.html", "phfooter"),
    carregar("/components/acesso.html", "authModal"),
    carregar("/components/acessibilidade.html", "acessibilidade-placeholder")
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



function syncMobileAuth() {
    const loginArea = document.getElementById('loginArea');
    const loginBtn = document.getElementById('loginOpenMobile');
    const profileBtn = document.getElementById('profileOpenMobile');
    if (!loginArea || !loginBtn || !profileBtn) return;

    // O display do próprio elemento não é afetado pelo d-none do pai
    const logado = getComputedStyle(loginArea).display === 'none';
    loginBtn.style.display = logado ? 'none' : '';
    profileBtn.style.display = logado ? '' : 'none';
}

document.addEventListener('click', function (e) {
    // Ao abrir o sidebar, atualiza qual botão aparece
    if (e.target.closest('.canvas-open')) syncMobileAuth();

    // Clique em ENTRAR do sidebar
    if (e.target.closest('#loginOpenMobile')) {
        e.preventDefault();
        document.querySelector('.offcanvas-menu-wrapper')
            .classList.remove('show-offcanvas-menu-wrapper');
        document.querySelector('.offcanvas-menu-overlay')
            .classList.remove('active');
        document.getElementById('loginOpen').click();
    }
});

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