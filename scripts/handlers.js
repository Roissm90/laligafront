$(document).ready(function () {
  const $lista = $(".nav-laliga-list");
  
  $(".target-journey").hide();

  $lista.on("click", ".list-item", function () {
    $(".list-item").removeClass('text-red-custom');
    $(this).addClass('text-red-custom');
    const jornada = $(this).data("jornada");
    const start = (jornada - 1) * partidosPorJornada;
    const end = start + partidosPorJornada;
    const partidosJornada = matches.slice(start, end);

    const $current = $(".current-journey");
    const $target = $(".target-journey");

    // FadeOut de current-journey
    $current.fadeOut(300, function () {
      // Limpiar target-journey excepto primer bloque
      $target.find(".table-journey").not(":first").remove();
      const $template = $target.find(".table-journey").first();

      // Rellenar target-journey con los partidos de la jornada seleccionada
      partidosJornada.forEach((partido, index) => {
        let $bloque = $template.clone();
        $bloque.insertAfter($target.find(".table-journey").last());
        $bloque.removeClass("finished finished-before pb-6 pb-16");

        // Asignar clases según estado del partido
        if (partido.status === "FINISHED") {
          $bloque.addClass("finished finished-before");
          $bloque.addClass("pb-16");
        } else {
          $bloque.removeClass("pb-16");
          $bloque.addClass("pb-6");
        }

        // Puntuaciones
        let homeScore = partido.score.fullTime.home ?? 0;
        let awayScore = partido.score.fullTime.away ?? 0;

        // Guardar nombres y TLA en data
        $bloque.data("homeName", partido.homeTeam.name);
        $bloque.data("awayName", partido.awayTeam.name);
        $bloque.data("homeTLA", partido.homeTeam.tla);
        $bloque.data("awayTLA", partido.awayTeam.tla);

        // Guardar escudos en data
        $bloque.data("homeCrest", teamCrests[partido.homeTeam.name] || '');
        $bloque.data("awayCrest", teamCrests[partido.awayTeam.name] || '');

        // Actualizar marcador
        $bloque.find(".result").text(`${homeScore} - ${awayScore}`);
      });

      // Eliminar el template original ahora que ya se han clonado todos los partidos
      $template.remove();
      // Actualizar título
      $target.find(".journey-title").text(`Jornada ${jornada}`);

      // Aplicar nombres, TLA y escudos según ancho inicial
      actualizarNombresTarget();

      // FadeIn de target-journey
      $target.fadeIn(300);
    });
  });

  const $anchor = $('.anchor-list .anchor-list-item');
  $anchor.click(function () {
    goToTarget($(this));
  });
});

//actualizar nombres, TLA y escudos según tamaño de pantalla en target-journey
function actualizarNombresTarget() {
  const usarTLA = window.matchMedia("(max-width: 767px)").matches;

  $(".target-journey .table-journey").each(function () {
    const $bloque = $(this);

    // Verificar que existan los datos
    const homeName = usarTLA ? $bloque.data("homeTLA") : $bloque.data("homeName");
    const awayName = usarTLA ? $bloque.data("awayTLA") : $bloque.data("awayName");

    const homeCrest = $bloque.data("homeCrest");
    const awayCrest = $bloque.data("awayCrest");

    if (!homeName || !awayName || !homeCrest || !awayCrest) return; // salta este bloque si faltan datos

    $bloque.find(".local").html(`
      <img src="${homeCrest}" alt="${homeName}" class="w-6 h-6 inline-block mr-2">
      ${homeName}
    `);

    $bloque.find(".away").html(`
      ${awayName}
      <img src="${awayCrest}" alt="${awayName}" class="w-6 h-6 inline-block ml-2">
    `);
  });
}

//funcion scrollear a la seccion indicada
function goToTarget($item) {
  const targetId = $item.data('target');
  const $target = $(targetId);

  if ($target.length) {
    const offset = window.matchMedia("(max-width: 767px)").matches ? 148 : 208;

    $('html, body').animate(
      {
        scrollTop: $target.offset().top - offset
      },
      600 // duración en ms
    );
  }
}

$(window).on("resize", actualizarNombresTarget);
