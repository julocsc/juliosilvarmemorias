/**
 * Contenido editable desde Decap CMS.
 * data/galeria.json y data/videos.json son la única fuente de verdad:
 * este archivo pinta el álbum y los videos en index.html y about-me.html.
 */
(function () {
  'use strict';

  var GALLERY_URL = 'data/galeria.json';
  var VIDEOS_URL = 'data/videos.json';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Decap guarda /images/archivo.jpg; el tema usa images/archivo.jpg.
  function normalizePath(path) {
    return String(path || '').replace(/^\/+/, '');
  }

  // Acepta URLs embed y también las normales de YouTube/Vimeo.
  function embedUrl(url) {
    var value = String(url || '').trim();
    var youtube = value.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/);
    if (youtube) return 'https://www.youtube.com/embed/' + youtube[1];
    var vimeo = value.match(/vimeo\.com\/(\d+)/);
    if (vimeo) return 'https://player.vimeo.com/video/' + vimeo[1];
    return value;
  }

  function loadJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error(url + ' → HTTP ' + response.status);
      return response.json();
    });
  }

  function showError(row, message) {
    if (row) {
      row.innerHTML = '<p style="padding:1rem 0;color:#a00">' + escapeHtml(message) + '</p>';
    }
  }

  function galleryItemHtml(foto) {
    var miniatura = normalizePath(foto.miniatura);
    var original = normalizePath(foto.original) || miniatura;
    var alta = /-370x464/i.test(miniatura);
    var titulo = escapeHtml(foto.titulo);

    return '<div class="col-12 col-sm-6 col-lg-4 isotope-item">' +
      '<article class="thumbnail-corporate' + (alta ? ' thumbnail-corporate-lg' : '') + '">' +
        '<img class="thumbnail-corporate-image" src="' + escapeHtml(miniatura) + '" alt="' + titulo + '" width="370" height="' + (alta ? '464' : '256') + '" loading="lazy"/>' +
        '<div class="thumbnail-corporate-caption">' +
          '<p class="thumbnail-corporate-title"><a href="#">' + titulo + '</a></p>' +
          '<p>' + escapeHtml(foto.descripcion) + '</p>' +
          '<a class="thumbnail-corporate-link" href="' + escapeHtml(original) + '" data-lightgallery="item">' +
            '<span class="icon mdi mdi-magnify"></span><span class="icon mdi mdi-magnify"></span>' +
          '</a>' +
        '</div>' +
        '<div class="thumbnail-corporate-dummy"></div>' +
      '</article>' +
    '</div>';
  }

  /**
   * En el HTML se quitó la clase `isotope-wrap` para que script.js no
   * inicialice Isotope con un contenedor vacío. Aquí se añade y se calcula
   * la malla con el contenido ya cargado (sin carrera de eventos).
   */
  function initIsotope(group) {
    if (!window.Isotope) return;

    var wrap = group.parentNode;
    wrap.classList.add('isotope-wrap');

    var iso = new window.Isotope(group, {
      itemSelector: '.isotope-item',
      layoutMode: group.getAttribute('data-isotope-layout') || 'masonry',
      filter: '*',
      transitionDuration: '0.4s'
    });

    window.addEventListener('resize', function () { iso.layout(); });
    window.setTimeout(function () { iso.layout(); }, 0);
  }

  function renderGallery(fotos, group) {
    var row = group && group.querySelector('[data-cms-gallery-row]');
    if (!row) return;

    if (!fotos.length) {
      showError(row, 'El álbum está vacío. Agrega fotos desde el CMS (/admin).');
      return;
    }

    row.innerHTML = fotos.map(galleryItemHtml).join('');
    initIsotope(group);
  }

  function videoCardHtml(video) {
    return '<div class="col-md-10 col-lg-6">' +
      '<div class="thumbnail-video-1 bg-gray-700">' +
        '<div class="embed-responsive embed-responsive-16by9">' +
          '<iframe width="570" height="320" src="' + escapeHtml(embedUrl(video.video)) + '" allowfullscreen="" loading="lazy"></iframe>' +
        '</div>' +
        '<div class="thumbnail-video__overlay video-overlay" style="background-image: url(' + escapeHtml(normalizePath(video.portada)) + ')">' +
          '<div class="button-video"></div>' +
          '<h5>' + escapeHtml(video.titulo) + '</h5>' +
          (video.descripcion ? '<p>' + escapeHtml(video.descripcion) + '</p>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderVideos(videos) {
    var row = document.querySelector('[data-cms-videos-row]');
    if (!row) return;

    if (!videos.length) {
      showError(row, 'Aún no hay videos. Agrega uno desde el CMS (/admin).');
      return;
    }

    row.innerHTML = videos.map(videoCardHtml).join('');

    Array.prototype.forEach.call(row.querySelectorAll('.video-overlay'), function (overlay) {
      overlay.style.opacity = '1';
      overlay.addEventListener('click', function () {
        overlay.style.transition = 'opacity .4s ease';
        overlay.style.opacity = '0';
        window.setTimeout(function () { overlay.style.display = 'none'; }, 400);
      });
    });
  }

  function init() {
    loadJson(GALLERY_URL)
      .then(function (data) {
        if (!data || !Array.isArray(data.fotos)) return;
        Array.prototype.forEach.call(document.querySelectorAll('[data-cms-gallery]'), function (group) {
          renderGallery(data.fotos, group);
        });
      })
      .catch(function (error) {
        console.warn('CMS: no se pudo cargar la galería.', error);
        Array.prototype.forEach.call(document.querySelectorAll('[data-cms-gallery-row]'), function (row) {
          showError(row, 'No se pudo cargar el álbum. Recarga la página.');
        });
      });

    loadJson(VIDEOS_URL)
      .then(function (data) {
        if (data && Array.isArray(data.videos)) renderVideos(data.videos);
      })
      .catch(function (error) {
        console.warn('CMS: no se pudieron cargar los videos.', error);
        showError(document.querySelector('[data-cms-videos-row]'), 'No se pudieron cargar los videos. Recarga la página.');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
