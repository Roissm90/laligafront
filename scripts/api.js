////VARIABLES
var matches = [];
var partidosPorJornada = 10;
var standings;
var currentPlayers;
var teamCrests = {};
var currentJourney;

$(document).ready(function () {
  const season = 2025;

  //// PETICIONES
  $.ajax({
    url: "https://laligaback.onrender.com/standings",
    method: "GET",
    success: function (data) {
      standings = data.standings[0].table;
      renderClasificacion(standings);
    },
    error: function (err) {
      console.error("Error Football-Data:", err);
    },
  });

  $.ajax({
    url: `https://laligaback.onrender.com/matches?season=${season}`,
    method: "GET",
    success: function (data) {
      matches = data.matches;

      const totalJornadas = Math.ceil(matches.length / partidosPorJornada);
      const $lista = $(".nav-laliga-list");

      for (let i = 1; i <= totalJornadas; i++) {
        const $li = $(`
          <li data-jornada="${i}" class="list-item flex-shrink-0">
            <a href="javascript:void(0)" class="px-4 py-2 rounded inline-block">
              J<span class="hidden md:inline">ornada</span> ${i}
            </a>
          </li>
        `);
        $lista.append($li);
      }

      const hoy = new Date();
      //const hoy = new Date("2025-12-20T00:00:00");
      let jornadaActual = 1;

      for (let j = 1; j <= totalJornadas; j++) {
        const start = (j - 1) * partidosPorJornada;
        const end = start + partidosPorJornada;
        const partidosJornada = matches.slice(start, end);

        const hayFuturo = partidosJornada.some(
          (partido) => new Date(partido.utcDate) >= hoy
        );
        if (hayFuturo) {
          jornadaActual = j;
          break;
        }
      }
      currentJourney = jornadaActual;
      // Marcar la jornada actual
      const $jornadaActualLi = $lista.find(
        `li[data-jornada="${jornadaActual}"]`
      );
      $jornadaActualLi.addClass("text-red-custom");
      const liOffset = $jornadaActualLi.position().left;
      $lista.animate(
        {
          scrollLeft: liOffset,
        },
        500
      );

      mostrarJornada(jornadaActual);
    },
    error: function (err) {
      console.error("Error al traer partidos:", err);
    },
  });

  $.ajax({
    url: `https://laligaback.onrender.com/teams?season=${season}`,
    method: "GET",
    success: function (data) {
      renderTeams(data.teams);

      // Crear mapa de escudos
      data.teams.forEach((team) => {
        teamCrests[team.name] = team.crest;
        teamCrests[team.tla] = team.crest;
      });
    },
    error: function (err) {
      console.error("Error al obtener equipos:", err);
    },
  });
});

//// FUNCIONES

function mostrarJornada(jornada) {
  const start = (jornada - 1) * partidosPorJornada;
  const end = start + partidosPorJornada;
  const partidosJornada = matches.slice(start, end);

  const $current = $(".current-journey");
  $current.find(".table-journey").not(":first").remove();
  const $template = $current.find(".table-journey").first();

  const usarTLA = window.matchMedia("(max-width: 767px)").matches;

  partidosJornada.forEach((partido, index) => {
    let $bloque;
    if (index === 0) {
      $bloque = $template;
    } else {
      $bloque = $template.clone();
      $bloque.insertAfter($current.find(".table-journey").last());
    }

    $bloque.removeClass("finished finished-before");
    if (partido.status === "FINISHED") {
      $bloque.addClass("finished finished-before");
    } else {
      $bloque.removeClass("pb-16");
      $bloque.addClass("pb-6");
    }

    let homeScore = partido.score.fullTime.home ?? 0;
    let awayScore = partido.score.fullTime.away ?? 0;

    $bloque.data("homeName", partido.homeTeam.name);
    $bloque.data("awayName", partido.awayTeam.name);
    $bloque.data("homeTLA", partido.homeTeam.tla);
    $bloque.data("awayTLA", partido.awayTeam.tla);

    // Renderizar resultados
    $bloque.find(".result").text(`${homeScore} - ${awayScore}`);

    // Renderizar nombres con escudos
    $bloque.find(".local").html(`
      <img src="${teamCrests[partido.homeTeam.name] || ""}" alt="${
      partido.homeTeam.name
    }" class="w-6 h-6 inline-block mr-2">
      ${usarTLA ? partido.homeTeam.tla : partido.homeTeam.name}
    `);

    $bloque.find(".away").html(`
      ${usarTLA ? partido.awayTeam.tla : partido.awayTeam.name}
      <img src="${teamCrests[partido.awayTeam.name] || ""}" alt="${
      partido.awayTeam.name
    }" class="w-6 h-6 inline-block ml-2">
    `);
  });

  $current.find(".journey-title").text(`Jornada ${jornada}`);
}

$(window).on("resize", function () {
  mostrarJornada(currentJourney);
});

function renderClasificacion(standings) {
  const $tabla = $(".table-clasification");
  $tabla.find(".row").not(":first").remove();

  standings.forEach((teamData, index) => {
    const team = teamData.team;
    const classBg = index % 2 === 0 ? "bg-gray-100" : "";
    const $row = $(`
      <div class="row flex items-center overflow-x-auto whitespace-nowrap space-x-4 mb-2 px-4 py-4 ${classBg}">
        <p class="flex-1 flex items-center space-x-2 min-w-[100px] md:min-w-[280px]">
          <img src="${team.crest}" alt="${team.name}" class="w-6 h-6">
          <span class="hidden md:block">${team.name}</span>
          <span class="md:hidden">${team.tla}</span>
        </p>
        <p class="flex-1 text-end font-bold">${teamData.points}</p>
        <p class="flex-1 text-end ">${teamData.won}</p>
        <p class="flex-1 text-end ">${teamData.draw}</p>
        <p class="flex-1 text-end ">${teamData.lost}</p>
        <p class="flex-1 text-end ">${teamData.goalsFor}</p>
        <p class="flex-1 text-end ">${teamData.goalsAgainst}</p>
      </div>
    `);
    $tabla.append($row);
  });
}

function renderTeams(teams) {
  const $lista = $(".anchor-list-teams");
  $lista.empty();

  teams.forEach((team) => {
    const $li = $(`
      <li class="anchor-list-item px-0 text-nowrap cursor-pointer">
        <img src="${team.crest}" class="w-12 h-12 min-w-12 min-h-12 object-cover object-center block md:hidden"/>
        <span class="hidden md:block font-semibold px-4">${team.name}</span>
      </li>
    `);

    $li.click(() => {
      $lista.find(".anchor-list-item").removeClass("text-red-custom");
      $li.addClass("text-red-custom");

      renderTeamDetail(team);
    });

    $lista.append($li);
  });
}

function renderTeamDetail(team) {
  const $wrapper = $(".wrapper-team");
  $wrapper.empty();

  const players = (team.squad || []).sort(
    (a, b) => a.shirtNumber - b.shirtNumber
  );
  currentPlayers = players;

  const $content = $(`
    <div class="team-detail mt-12 p-6 bg-gray-50 rounded shadow">
      <div class="flex flex-col md:flex-row items-center sm:items-start mb-6">
        <img src="${team.crest}" alt="${
    team.name
  }" class="w-24 h-24 md:w-32 md:h-32 mr-0 md:mr-6 mb-4 md:mb-0">
        <a href="${
          team.website
        }" target="_blank" class="flex flex-col items-center sm:items-start">
          <h3 class="text-2xl w-fit font-bold link-hover relative cursor-pointer text-center sm:text-start">${
            team.name
          }</h3>
          ${
            team.founded
              ? `<p class="text-gray-600 text-center sm:text-start">Fundado en ${team.founded}</p>`
              : ""
          }
          <h3 class="text-gray-600 text-center sm:text-start">Estadio: ${
            team.venue
          }</h3>
          <h4 class="text-xl text-center sm:text-start">Entrenador: ${
            team.coach.name
          }</h4>
        </a>
      </div>
      <h3 class="text-xl font-semibold mb-2 text-center sm:text-left">Jugadores</h3>
      <ul class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
        ${players
          .map(
            (player) => `
          <li class="flex justify-center sm:justify-start border-b py-1 px-0 rounded text-center sm:text-left player-item" data-player-id="${player.id}">
            <span>${player.name}</span>
          </li>
        `
          )
          .join("")}
      </ul>
    </div>
  `);

  $wrapper.append($content);

  $("html, body").animate(
    {
      scrollTop: $wrapper.offset().top - 100,
    },
    500
  );
}

$(document).on("click", ".player-item", function () {
  const id = $(this).data("player-id");
  const player = currentPlayers.find((p) => p.id === id);
  console.log(player);
});
