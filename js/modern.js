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

    var motion = document.documentElement.classList.contains('motion') && 'IntersectionObserver' in window;
    if (motion) quietMotion();

    // Reveal-on-scroll; items arriving together cascade slightly.
    var els = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            var k = 0;
            entries.forEach(function (e) {
                if (e.isIntersecting) {
                    e.target.style.setProperty('--rd', (k++ * 0.12) + 's');
                    e.target.classList.add('in'); io.unobserve(e.target);
                }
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

    // Gallery: full-screen viewer with arrow keys and swipe.
    var shots = Array.prototype.slice.call(document.querySelectorAll('.photo-grid .ph'));
    var lb = document.querySelector('.lightbox');
    if (shots.length && lb) {
        document.body.appendChild(lb); // escape the main column so it covers the sidebar too
        var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap'), cur = 0;
        var title = document.querySelector('.photo-grid').dataset.gallery;
        var show = function (i) {
            cur = (i + shots.length) % shots.length;
            lbImg.src = shots[cur].href;
            lbImg.alt = shots[cur].querySelector('img').alt;
            lbCap.textContent = title + ' · ' + (cur + 1) + ' / ' + shots.length;
            new Image().src = shots[(cur + 1) % shots.length].href; // preload next
        };
        var open = function (i) { show(i); lb.hidden = false; document.body.classList.add('lb-open'); lb.querySelector('.lb-close').focus(); };
        var close = function () { lb.hidden = true; document.body.classList.remove('lb-open'); shots[cur].focus(); };
        shots.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); open(i); }); });
        lb.querySelector('.lb-close').addEventListener('click', close);
        lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
        lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
        lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-frame')) close(); });
        document.addEventListener('keydown', function (e) {
            if (lb.hidden) return;
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowLeft') show(cur - 1);
            else if (e.key === 'ArrowRight') show(cur + 1);
        });
        var x0 = null;
        lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
        lb.addEventListener('touchend', function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0; x0 = null;
            if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
        });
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

    function quietMotion() {
        // 1. Line art draws itself in when it scrolls into view.
        var shapes = 'path, line, polyline, polygon, circle, ellipse, rect';
        var inkIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                var svg = e.target;
                inkIO.unobserve(svg);
                svg.classList.add('inked');
                setTimeout(function () { // hand back to plain strokes once drawn
                    svg.classList.remove('ink-ready', 'inked'); svg.classList.add('ink-done');
                }, 3200);
            });
        }, { rootMargin: '0px 0px -6% 0px' });
        document.querySelectorAll('svg.motif').forEach(function (svg) {
            var parts = svg.querySelectorAll(shapes), n = parts.length;
            var dur = Math.min(2.2, 1.1 + n * 0.012);
            Array.prototype.forEach.call(parts, function (el, i) {
                var len = 0;
                try { len = el.getTotalLength(); } catch (err) { }
                if (!len) return;
                el.classList.add('ink');
                el.style.setProperty('--len', Math.ceil(len) + 1);
                el.style.setProperty('--d', (i / Math.max(n, 1) * 0.7).toFixed(3) + 's');
            });
            svg.style.setProperty('--dur', dur + 's');
            svg.style.setProperty('--fd', (dur * 0.6).toFixed(2) + 's');
            svg.classList.add('ink-ready');
            svg.getBoundingClientRect(); // commit the undrawn state before observing
            inkIO.observe(svg);
        });

        // 2. Layered heroes and the reading-progress hairline, one rAF per scroll.
        var heroes = document.querySelectorAll('.hero, .page-hero, .stage-hero');
        var zari = document.querySelector('.zari');
        var queued = false;
        var update = function () {
            queued = false;
            var vh = window.innerHeight;
            heroes.forEach(function (h) {
                var r = h.getBoundingClientRect();
                if (r.bottom < -200 || r.top > vh) return;
                h.style.setProperty('--py', Math.round(Math.max(0, -r.top)));
            });
            var max = document.documentElement.scrollHeight - vh;
            zari.style.setProperty('--progress', max > 200 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
        };
        var onScroll = function () { if (!queued) { queued = true; requestAnimationFrame(update); } };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        update();

        // 3. A soft light that follows the pointer across framed panels.
        if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
            document.addEventListener('pointermove', function (e) {
                var t = e.target.closest && e.target.closest('.frame, .cv-plaque, .gc-img');
                if (!t) return;
                var r = t.getBoundingClientRect();
                t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                t.style.setProperty('--my', (e.clientY - r.top) + 'px');
            }, { passive: true });
        }
    }
})();
