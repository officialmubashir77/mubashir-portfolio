(function ($, window, document) {
    'use strict';

    $(document).ready(function () {
        var $window = $(window);
        var $body = $('body');
        var $header = $('#siteHeader');
        var $mainNav = $('#mainNav');
        var $navLinks = $('.navbar-nav .nav-link');
        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Sticky Header
        function updateHeader() {
            $header.toggleClass('is-scrolled', $window.scrollTop() > 20);
        }
        updateHeader();
        $window.on('scroll.header', updateHeader);

        // Mobile Navigation
        if ($mainNav.length) {
            $mainNav.on('show.bs.collapse', function () {
                if (window.innerWidth <= 991) { $body.addClass('menu-open'); }
            });
            $mainNav.on('hidden.bs.collapse', function () { $body.removeClass('menu-open'); });
            $window.on('resize.nav', function () {
                if (window.innerWidth > 991) { $body.removeClass('menu-open'); }
            });
        }

        // Placeholder Links
        $('a[data-placeholder-link]').on('click.placeholder', function (event) { event.preventDefault(); });

        // Smooth Scroll
        $('a[href^="#"]').on('click.smoothScroll', function (event) {
            var targetId = $(this).attr('href');
            if (!targetId || targetId === '#') { return; }
            var $target = $(targetId);
            if (!$target.length) { return; }
            event.preventDefault();
            var destination = Math.max(0, $target.offset().top - 68);
            if (reduceMotion) {
                window.scrollTo(0, destination);
            } else {
                $('html, body').stop(true).animate({ scrollTop: destination }, 620);
            }
            if ($mainNav.hasClass('show') && window.bootstrap) {
                bootstrap.Collapse.getOrCreateInstance($mainNav[0]).hide();
            }
        });

        // Active Navigation
        var navSections = [];
        $navLinks.each(function () {
            var id = $(this).attr('href');
            if (id && id.charAt(0) === '#' && $(id).length) {
                navSections.push({ id: id, element: $(id)[0], link: this });
            }
        });
        if ('IntersectionObserver' in window && navSections.length) {
            var navObserver = new IntersectionObserver(function (entries) {
                var visible = entries.filter(function (entry) { return entry.isIntersecting; });
                if (!visible.length) { return; }
                visible.sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
                var id = '#' + visible[0].target.id;
                $navLinks.removeClass('active').removeAttr('aria-current');
                $navLinks.filter('[href="' + id + '"]').addClass('active').attr('aria-current', 'page');
            }, { rootMargin: '-25% 0px -60% 0px', threshold: [0.05, 0.2, 0.5] });
            navSections.forEach(function (item) { navObserver.observe(item.element); });
        }

        // Portfolio Tabs
        $('#portfolioTabs button[data-bs-toggle="tab"]').on('shown.bs.tab', function () {
            var pane = $($(this).attr('data-bs-target'));
            pane.find('.reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-scale').addClass('is-revealed');
        });
        var $viewMore = $('#viewMoreProjects');
        var $extraProjects = $('#allExtraProjects');
        if ($viewMore.length && $extraProjects.length) {
            $viewMore.on('click', function () {
                var willShow = !$extraProjects.hasClass('is-visible');
                $extraProjects.toggleClass('is-visible', willShow);
                $viewMore.attr('aria-expanded', String(willShow)).text(willShow ? 'Show Fewer Projects' : 'View More Projects');
                if (willShow) {
                    $extraProjects.find('.reveal, .reveal-up').each(function (index) {
                        this.style.setProperty('--reveal-delay', Math.min(index % 4, 3) * 80 + 'ms');
                        $(this).addClass('is-revealed');
                    });
                }
            });
        }

        // Owl Carousel
        var $featured = $('.featured-carousel');
        if ($featured.length && $.fn.owlCarousel) {
            $featured.owlCarousel({
                loop: true,
                margin: 20,
                nav: true,
                dots: false,
                smartSpeed: 560,
                autoplay: false,
                mouseDrag: true,
                touchDrag: true,
                navText: ['<span aria-hidden="true">&larr;</span>', '<span aria-hidden="true">&rarr;</span>'],
                responsive: {
                    0: { items: 1 },
                    576: { items: 1 },
                    768: { items: 2 },
                    992: { items: 2 },
                    1200: { items: 3 }
                }
            });
        }

        // Scroll Reveal / Intersection Observer
        var revealItems = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right, .reveal-scale');
        revealItems.forEach(function (item) {
            var delay = parseInt(item.getAttribute('data-delay') || '0', 10);
            item.style.setProperty('--reveal-delay', Math.max(0, Math.min(delay, 480)) + 'ms');
        });
        if (reduceMotion || !('IntersectionObserver' in window)) {
            revealItems.forEach(function (item) { item.classList.add('is-revealed'); });
        } else {
            var revealObserver = new IntersectionObserver(function (entries, observer) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-revealed');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
            revealItems.forEach(function (item) {
                if (!item.closest('.tab-pane:not(.active)') && !item.closest('.all-extra-projects')) {
                    revealObserver.observe(item);
                }
            });
        }

        // Project Card Interactions
        $('.project-grid').each(function () {
            $(this).find('.project-card').each(function (index) {
                if (!this.hasAttribute('data-delay')) {
                    this.style.setProperty('--reveal-delay', (index % 4) * 80 + 'ms');
                }
            });
        });

        // Back to Top / footer year
        $('#currentYear').text(new Date().getFullYear());
        $('#backToTop').on('click.backToTop', function () {
            $navLinks.removeClass('active').removeAttr('aria-current');
        });

        document.documentElement.setAttribute('data-js-ready', 'true');
    });
})(window.jQuery, window, document);
