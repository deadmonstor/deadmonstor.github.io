/* The jobs and projects shown on the home page. */
const experienceList = [
  {
    date: "December 2026 – Present",
    company: "Flix Interactive",
    companyUrl: "https://www.flixinteractive.com/",
    title: "Experienced Engineer",
    description: "Multiplayer networking and performance work on Sea of Thieves in C++ and Unreal Engine.",
    links: [
      { url: "https://www.flixinteractive.com/", text: "Flix Interactive" }
    ]
  },
  {
    date: "2026 – Present",
    company: "s&box",
    companyUrl: "https://github.com/Facepunch/sbox-public",
    title: "Open source contributor",
    description: "56 accepted pull requests to Facepunch's C# game engine, covering networking, the editor, the scene system, rendering and memory leaks. Idle network objects now sleep until something changes, so 10,000 of them went from 6.35 ms to 0.02 ms per tick.",
    links: [
      { url: "https://github.com/Facepunch/sbox-public/pulls?q=is%3Apr+author%3Adeadmonstor+label%3Aaccepted", text: "Accepted pull requests" },
      { url: "blog/network-dormancy-in-s-and-box.html", text: "Network dormancy" }
    ]
  },
  {
    date: "2026 – Present",
    company: "HackerOne",
    title: "Security research",
    description: "I look for vulnerabilities in games and game engines. 11 reports so far, all 11 valid."
  },
  {
    date: "May 2026 – December 2026",
    company: "Flix Interactive",
    companyUrl: "https://www.flixinteractive.com/",
    title: "Software Engineer Level 2",
    description: "Networked gameplay systems and performance work, focusing on CPU, memory, and bandwidth costs.",
    links: [
      { url: "https://www.seaofthieves.com/", text: "Sea of Thieves" },
      { url: "https://store.steampowered.com/app/2968420/PowerWash_Simulator_2/", text: "PowerWash Simulator 2" },
      { url: "https://www.flixinteractive.com/", text: "Flix Interactive" }
    ]
  },
  {
    date: "June 2024 – May 2026",
    company: "Flix Interactive",
    companyUrl: "https://www.flixinteractive.com/",
    title: "Software Engineer Level 1",
    description: "Worked on Sea of Thieves and PowerWash Simulator 2, using C++ and Unreal Engine alongside C# and Unity.",
    links: [
      { url: "https://www.seaofthieves.com/", text: "Sea of Thieves" },
      { url: "https://store.steampowered.com/app/2968420/PowerWash_Simulator_2/", text: "PowerWash Simulator 2" },
      { url: "https://www.flixinteractive.com/", text: "Flix Interactive" }
    ]
  },
  {
    date: "2024",
    company: "Idle Fields",
    companyUrl: "https://store.steampowered.com/app/1807570/Idle_Fields/",
    title: "Developer",
    description: "An idle game I made with a friend in Unity and C#, released on Steam in February 2024.",
    links: [
      { url: "https://store.steampowered.com/app/1807570/Idle_Fields/", text: "Idle Fields on Steam" }
    ]
  },
  {
    date: "2023 – 2024",
    company: "Flix Interactive",
    companyUrl: "https://www.flixinteractive.com/",
    title: "Junior Engineer",
    description: "C++ and Unreal Engine work on Sea of Thieves, including networking, performance, and engine changes.",
    links: [
      { url: "https://www.seaofthieves.com/", text: "Sea of Thieves" }
    ]
  },
  {
    date: "2021 – 2022",
    company: "Playground Games",
    companyUrl: "https://www.playground-games.com/",
    title: "Associate Engineer (Placement)",
    description: "C# and WPF tools for Fable. Worked with content creators to improve workflows and fix bugs.",
    links: [
      { url: "https://www.playground-games.com/", text: "Playground Games" },
      { url: "https://www.xbox.com/en-GB/games/fable", text: "Fable" }
    ]
  },
  {
    date: "2019 – 2023",
    company: "Staffordshire University",
    companyUrl: "https://www.staffs.ac.uk/",
    title: "BSc (Hons) Computer Games Development",
    description: "Studied game development in C++ and C#. Projects included an MMO backend, multiplayer games, networked AI, and OpenGL.",
    links: [
      { url: "blog/designing-a-scalable-mmo-my-final-year-project.html", text: "MMO Backend" },
      { url: "blog/online-co-op-tower-defence-multiplayer-and-optimization.html", text: "Tower Defence" }
    ]
  },
  {
    date: "2013 – 2018",
    company: "Garry's Mod",
    companyUrl: "https://gmod.facepunch.com/",
    title: "Personal projects",
    description: "Built Lua scripts and custom content for Garry's Mod, used by thousands of players. Rainbow Physgun still has over 1,700 subscribers on the Workshop.",
    links: [
      { url: "https://steamcommunity.com/sharedfiles/filedetails/?id=587066456", text: "Rainbow Physgun" },
      { url: "https://steamcommunity.com/sharedfiles/filedetails/?id=716564019", text: "Levelling System" },
      { url: "blog/how-garry-s-mod-kickstarted-my-game-dev-journey.html", text: "Garry's Mod Content" }
    ]
  }
];

const projectList = [
  {
    title: "s&box",
    classes: "personalprojects csharp custom-engine sbox ",
    image: "assets/img/sbox.jpg",
    alt: "s&box",
    summary: "Networking, rendering, editor and memory fixes in Facepunch's game engine, with 56 pull requests accepted.",
    date: "2026 - Present",
    links: [
      { url: "https://github.com/Facepunch/sbox-public/pulls?q=is%3Apr+author%3Adeadmonstor+label%3Aaccepted", text: "Accepted PRs" },
      { url: "blog/network-dormancy-in-s-and-box.html", text: "Read dormancy article" }
    ]
  },
  {
    title: "Spoils or Soil",
    classes: "personalprojects csharp sbox ",
    image: "assets/img/optimized/portfolio/spoils-or-soil.jpg",
    alt: "Spoils or Soil",
    summary: "A 1-4 player fantasy extraction game in s&box, made with Attempted Games for Game Jam III. I wrote most of the code and networking.",
    date: "2026",
    links: [
      { url: "https://sbox.game/attemptedgames/projectironencore", text: "Play on s&box" }
    ]
  },
  {
    title: "Deposit Not Included",
    classes: "personalprojects csharp sbox ",
    image: "assets/img/optimized/portfolio/deposit-not-included.jpg",
    alt: "Deposit Not Included",
    summary: "A co-op s&box game about repairing a house before the landlord turns up, made with Attempted Games. I wrote most of the code and networking.",
    date: "2026",
    links: [
      { url: "https://sbox.game/attemptedgames/sboxgamejam2", text: "Play on s&box" }
    ]
  },
  {
    title: "Sea of Thieves",
    classes: "professional cplusplus unreal ",
    image: "assets/img/optimized/portfolio/seaofthieves.jpg",
    alt: "Sea of Thieves",
    summary: "Networking and performance work in C++ and Unreal Engine.",
    date: "2023 - 2025, 2026 - Present",
    links: [
      { url: "https://www.seaofthieves.com/", text: "Sea of Thieves Website" }
    ]
  },
  {
    title: "Unannounced AAA Project",
    classes: "professional cplusplus unreal ",
    image: "assets/img/optimized/code.jpg",
    alt: "Unannounced AAA Project",
    summary: "Networking and performance work in C++ and Unreal Engine.",
    date: "2026",
    links: []
  },
  {
    title: "PowerWash Simulator 2",
    classes: "professional csharp unity",
    image: "assets/img/optimized/portfolio/powerwash.png",
    alt: "PowerWash Simulator 2",
    summary: "Worked on the release of PowerWash Simulator 2 in C# and Unity.",
    date: "2025",
    links: [
      { url: "https://store.steampowered.com/app/2968420/PowerWash_Simulator_2/", text: "PowerWash Simulator 2 on Steam" }
    ]
  },
  {
    title: "Fable",
    classes: "professional csharp custom-engine ",
    image: "assets/img/optimized/fable.jpg",
    alt: "Fable",
    summary: "Built and maintained C# and WPF tools for content creators working on Fable.",
    date: "2021 - 2022",
    links: [
      { url: "https://www.xbox.com/en-GB/games/fable", text: "Fable Website" },
    ]
  },
  {
    title: "Forza Horizon",
    classes: "professional csharp custom-engine ",
    image: "assets/img/optimized/forza.jpg",
    alt: "Forza Horizon",
    summary: "Worked on game and engine tools in C#.",
    date: "2022",
    links: [
      { url: "https://forza.net/", text: "Forza Horizon Website" },
    ]
  },
  {
    title: "Acorn2D Custom Engine",
    classes: "personalprojects cplusplus lua custom-engine ",
    image: "assets/img/optimized/portfolio/portfolio-12.png",
    alt: "Acorn2D Custom Engine",
    summary: "A 2D multiplayer engine I made with a friend in C++.",
    date: "2024",
    links: [
      { url: "blog/building-acorn2d-tools-from-a-custom-multiplayer-engine.html", text: "Read Acorn2D article" }
    ]
  },
  {
    title: "MMO Services/Sharded Backend",
    classes: "universityprojects csharp custom-engine unity ",
    image: "assets/img/optimized/portfolio/portfolio-9.jpg",
    alt: "MMO Services/Sharded Backend",
    summary: "My final year project, a sharded MMO backend in C# with a Unity client.",
    date: "2023",
    links: [
      { url: "blog/designing-a-scalable-mmo-my-final-year-project.html", text: "Read MMO backend article" }
    ]
  },
  {
    title: "Into the Crypt",
    classes: "universityprojects cplusplus custom-engine ",
    image: "assets/img/optimized/portfolio/portfolio-7.jpg",
    alt: "Into the Crypt",
    summary: "A game and engine made by a team of 9 in C++ and OpenGL.",
    date: "2023",
    links: []
  },
  {
    title: "Pinecone Networking",
    classes: "personalprojects unity csharp ",
    image: "assets/img/optimized/portfolio/portfolio-14.png",
    alt: "Pinecone Networking",
    summary: "A networking library for Unity in C#, made with a friend.",
    date: "2022",
    links: [
      { url: "blog/using-roslyn-source-generators-to-create-a-networking-library.html", text: "Read Roslyn article" }
    ]
  },
  {
    title: "Online Multiplayer Tower Defence",
    classes: "universityprojects unity csharp ",
    image: "assets/img/optimized/portfolio/portfolio-0.jpg",
    alt: "Online Multiplayer Tower Defence",
    summary: "An online co-op tower defence game in Unity and C#.",
    date: "2020",
    links: [
      { url: "blog/online-co-op-tower-defence-multiplayer-and-optimization.html", text: "Read tower defence article" }
    ]
  },
  {
    title: "Garry's Mod Content Creation",
    classes: "personalprojects otherengine lua ",
    image: "assets/img/gmod.jpg",
    alt: "Garry's mod Content Creation",
    summary: "Lua scripts and addons, played by thousands of people.",
    date: "2015",
    links: [
      { url: "https://steamcommunity.com/sharedfiles/filedetails/?id=587066456", text: "Rainbow Physgun" },
      { url: "blog/how-garry-s-mod-kickstarted-my-game-dev-journey.html", text: "Read Garry's Mod article" }
    ]
  }
];

function parseExperienceDate(dateStr) {
  if (!dateStr) return 0;
  if (dateStr.toLowerCase().includes('present')) return Number.MAX_SAFE_INTEGER;
  const endDate = dateStr.split('–').pop().trim();
  const monthYearMatch = endDate.match(/^([A-Za-z]+) (\d{4})$/);
  if (monthYearMatch) {
    const timestamp = Date.parse(`1 ${endDate}`);
    if (!Number.isNaN(timestamp)) return timestamp;
  }
  const yearMatch = dateStr.match(/(\d{4})/g);
  if (yearMatch && yearMatch.length > 0) {
    return new Date(parseInt(yearMatch[yearMatch.length - 1]), 11, 31).getTime();
  }
  return 0;
}

function escapeHtml(value) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderLink({ url, text }, label) {
  const external = /^https?:/.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a href="${escapeHtml(url)}"${external}${label ? ` aria-label="${escapeHtml(label)}"` : ''}>${escapeHtml(text)}</a>`;
}

function renderExperience() {
  const companies = new Map();
  [...experienceList]
    .sort((a, b) => parseExperienceDate(b.date) - parseExperienceDate(a.date))
    .forEach(role => companies.set(role.company, [...(companies.get(role.company) || []), role]));

  return `<div class="experience-cards">${[...companies].map(([company, roles]) => {
    const { companyUrl } = roles[0];
    const links = new Map(roles.flatMap(role => role.links || [])
      .filter(link => link.url !== companyUrl)
      .map(link => [link.url, link]));
    return `
				<article class="experience-card">
					<header class="experience-company">
						<h3>${companyUrl ? renderLink({ url: companyUrl, text: company }) : escapeHtml(company)}</h3>
					</header>
					<div class="experience-roles">${roles.map(role => `
						<div class="experience-role">
							<div class="experience-role-heading">
								<h4>${escapeHtml(role.title)}</h4>
								<span class="experience-date">${escapeHtml(role.date)}</span>
							</div>
							<p>${escapeHtml(role.description)}</p>
						</div>`).join('')}
					</div>${links.size ? `
					<nav class="experience-links" aria-label="${escapeHtml(company)} projects and articles">${[...links.values()].map(link => renderLink(link)).join('')}</nav>` : ''}
				</article>`;
  }).join('')}
				</div>`;
}

function renderProjects() {
  return `<div id="port-image" class="container"><div class="row">${projectList.map(project => `
							<div class="${project.classes.trim()} grid mix col-md-4 col-sm-6 col-xs-12">
								<h3 class="title">${escapeHtml(project.title)}</h3>
								<figure class="port-desc">
									<img src="${project.image}" data-max-width="800" class="img-responsive" alt="${escapeHtml(project.alt)}" loading="lazy" decoding="async">
									<figcaption>
										<div class="project-summary">${escapeHtml(project.summary)}</div>
										<div class="project-date">Date: ${escapeHtml(project.date)}</div>
										<div class="project-links">${project.links.map(link => renderLink(link, `${project.title}: ${link.text}`)).join('')}</div>
									</figcaption>
								</figure>
							</div>`).join('')}
						</div></div>`;
}

module.exports = { renderExperience, renderProjects };
