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
    description: "Over 50 accepted pull requests to Facepunch's C# game engine. Tracking 10,000 objects for undo went from 8.4 s to under 2 ms, and destroying a parent with 50,000 children went from 4 s to 45 ms.",
    links: [
      { url: "https://github.com/Facepunch/sbox-public/pulls?q=is%3Apr+author%3Adeadmonstor+label%3Aaccepted", text: "Accepted pull requests" },
      { url: "https://github.com/Facepunch/sbox-public/pull/12286", text: "Undo fix" },
      { url: "https://github.com/Facepunch/sbox-public/pull/12323", text: "Destroy fix" }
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
    description: "C# and WPF tools for Fable, plus game and engine tools for Forza Horizon. Worked with content creators to improve workflows and fix bugs.",
    links: [
      { url: "https://www.playground-games.com/", text: "Playground Games" },
      { url: "https://www.xbox.com/en-GB/games/fable", text: "Fable" },
      { url: "https://forza.net/", text: "Forza Horizon" }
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

const selectedWork = [
  {
    title: "s&box",
    image: "assets/img/sbox.jpg",
    summary: "Community contributions to Facepunch's game engine, covering networking, rendering, the editor and memory leaks. With my network dormancy change, 10,000 idle objects went from 6.35 ms to 0.02 ms per tick.",
    date: "2026 - Present",
    links: [
      { url: "blog/network-dormancy-in-s-and-box.html", text: "Network dormancy" },
      { url: "blog/how-a-medkit-broke-networking-in-s-and-box.html", text: "The medkit bug" },
      { url: "https://github.com/Facepunch/sbox-public/pulls?q=is%3Apr+author%3Adeadmonstor+label%3Aaccepted", text: "Accepted PRs" }
    ]
  },
  {
    title: "Sea of Thieves",
    image: "assets/img/optimized/portfolio/seaofthieves.jpg",
    summary: "C++ gameplay and multiplayer networking features in Unreal Engine. I've also tracked down desyncs, memory leaks and frame drops using Unreal Insights and PIX.",
    date: "2023 - 2025, 2026 - Present",
    links: [
      { url: "https://www.seaofthieves.com/", text: "Sea of Thieves website" }
    ]
  },
  {
    title: "Fable",
    image: "assets/img/optimized/fable.jpg",
    summary: "Maintained and improved C# and WPF tools used daily by over 100 content creators, during my placement at Playground Games.",
    date: "2021 - 2022",
    links: [
      { url: "https://www.xbox.com/en-GB/games/fable", text: "Fable website" }
    ]
  },
  {
    title: "Spoils or Soil",
    image: "assets/img/optimized/portfolio/spoils-or-soil.jpg",
    video: { id: "6udBZIA5P9A", title: "Spoils or Soil trailer" },
    summary: "A 1-4 player fantasy extraction game in s&box, made with Attempted Games for Game Jam III. I wrote most of the code and networking.",
    date: "2026",
    links: [
      { url: "https://sbox.game/attemptedgames/projectironencore", text: "Play on s&box" }
    ]
  }
];

const projectList = [
  {
    title: "Deposit Not Included",
    summary: "A co-op s&box game about repairing a house before the landlord turns up, made with Attempted Games. I wrote most of the code and networking.",
    date: "2026",
    links: [
      { url: "https://sbox.game/attemptedgames/sboxgamejam2", text: "Play on s&box" }
    ]
  },
  {
    title: "Unannounced AAA Project",
    summary: "Networking and performance work in C++ and Unreal Engine.",
    date: "2026",
    links: []
  },
  {
    title: "PowerWash Simulator 2",
    summary: "Worked on the release of PowerWash Simulator 2 in C# and Unity.",
    date: "2025",
    links: [
      { url: "https://store.steampowered.com/app/2968420/PowerWash_Simulator_2/", text: "View on Steam" }
    ]
  },
  {
    title: "Idle Fields",
    summary: "An idle game I made with a friend in Unity and C#.",
    date: "2024",
    links: [
      { url: "https://store.steampowered.com/app/1807570/Idle_Fields/", text: "View on Steam" }
    ]
  },
  {
    title: "Acorn2D Custom Engine",
    summary: "A 2D multiplayer engine I made with a friend in C++.",
    date: "2024",
    links: [
      { url: "blog/building-acorn2d-tools-from-a-custom-multiplayer-engine.html", text: "How we built Acorn2D" }
    ]
  },
  {
    title: "MMO Services/Sharded Backend",
    summary: "My final year project, a sharded MMO backend in C# with a Unity client.",
    date: "2023",
    links: [
      { url: "blog/designing-a-scalable-mmo-my-final-year-project.html", text: "MMO backend design" }
    ]
  },
  {
    title: "Pinecone Networking",
    summary: "A networking library for Unity in C#, made with a friend.",
    date: "2022",
    links: [
      { url: "blog/using-roslyn-source-generators-to-create-a-networking-library.html", text: "Roslyn source generators" }
    ]
  },
  {
    title: "Forza Horizon",
    summary: "Worked on game and engine tools in C#.",
    date: "2022",
    links: [
      { url: "https://forza.net/", text: "Forza website" }
    ]
  },
  {
    title: "Garry's Mod Content Creation",
    summary: "Lua scripts and addons, played by thousands of people.",
    date: "2013 - 2018",
    links: [
      { url: "https://steamcommunity.com/sharedfiles/filedetails/?id=587066456", text: "Rainbow Physgun" },
      { url: "blog/how-garry-s-mod-kickstarted-my-game-dev-journey.html", text: "How I started out" }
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

function renderProjectLinks({ title, links }) {
  return links.length
    ? `<div class="project-links">${links.map(link => renderLink(link, `${title}: ${link.text}`)).join('')}</div>`
    : '';
}

function renderWorkImage({ image, video }) {
  const img = `<img src="${image}" data-max-width="800" alt="" loading="lazy" decoding="async">`;
  return video
    ? `<a class="work-video" href="https://www.youtube.com/watch?v=${video.id}" target="_blank" rel="noopener noreferrer" data-video="${video.id}" data-video-title="${escapeHtml(video.title)}" aria-label="${escapeHtml(video.title)}">${img}<span>▶ Trailer</span></a>`
    : img;
}

function renderSelectedWork() {
  return `<div class="work-grid">${selectedWork.map(project => `
				<article class="work-card">
					${renderWorkImage(project)}
					<div class="work-copy">
						<span class="project-date">${escapeHtml(project.date)}</span>
						<h3>${escapeHtml(project.title)}</h3>
						<p>${escapeHtml(project.summary)}</p>
						${renderProjectLinks(project)}
					</div>
				</article>`).join('')}
			</div>`;
}

function renderProjects() {
  return `<ul class="project-list">${projectList.map(project => `
				<li>
					<h3>${escapeHtml(project.title)}</h3>
					<div>
						<p>${escapeHtml(project.summary)}</p>
						${renderProjectLinks(project)}
					</div>
					<span class="project-date">${escapeHtml(project.date)}</span>
				</li>`).join('')}
			</ul>`;
}

module.exports = { renderExperience, renderSelectedWork, renderProjects };
