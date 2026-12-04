(function () {
    // Sidebar: off-canvas on small screens.
    var toggle = document.querySelector('.nav-toggle');
    var setOpen = function (open) {
        document.body.classList.toggle('sb-open', open);
        toggle.setAttribute('aria-expanded', open);
    };
    toggle.addEventListener('click', function () { setOpen(!document.body.classList.contains('sb-open')); });
    document.querySelector('.sb-scrim').addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

    // Reveal-on-scroll.
    var els = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
            });
        }, { rootMargin: '0px 0px -8% 0px' });
        els.forEach(function (el) { io.observe(el); });
    } else {
        els.forEach(function (el) { el.classList.add('in'); });
    }

    // Media list: filter by source.
    var media = document.querySelectorAll('.media-item');
    if (media.length) {
        var mcount = document.querySelector('.media-filters .count');
        var setM = function () { var n = document.querySelectorAll('.media-item:not(.hide)').length; mcount.textContent = n + ' items'; };
        document.querySelectorAll('[data-media]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                document.querySelectorAll('[data-media]').forEach(function (b) { b.classList.remove('on'); });
                btn.classList.add('on');
                media.forEach(function (it) { it.classList.toggle('hide', btn.dataset.media !== 'all' && it.dataset.src !== btn.dataset.media); });
                setM();
            });
        });
        setM();
    }

    // Publications: filter by type, expand abstracts.
    var items = document.querySelectorAll('.pitems .item');
    if (!items.length) return;

    var count = document.querySelector('.filters .count');
    var setCount = function () {
        var n = document.querySelectorAll('.pitems .item:not(.hide)').length;
        if (count) count.textContent = n + (n === 1 ? ' item' : ' items');
    };
    document.querySelectorAll('.filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('on'); });
            btn.classList.add('on');
            var f = btn.dataset.filter;
            items.forEach(function (it) {
                it.classList.toggle('hide', f !== 'all' && !it.classList.contains(f));
            });
            setCount();
        });
    });
    setCount();

    document.querySelectorAll('.pitems .pubcollapse').forEach(function (a) {
        a.setAttribute('aria-label', 'Show abstract');
        a.addEventListener('click', function (e) {
            e.preventDefault();
            a.closest('.item').classList.toggle('open');
        });
    });
})();
