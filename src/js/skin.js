'use strict';
/* The opening screen */
const PX=(cells,n=7)=>`<svg viewBox="0 0 ${n} ${n}" aria-hidden="true">${cells.map(c=>`<rect x="${c[0]}" y="${c[1]}" width="${c[2]||1}" height="${c[3]||1}"/>`).join('')}</svg>`;
const SQUARES='<svg class="px" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h5v5H1zM6 1h5v5H6z"/></svg>';
const CROSS=PX([[3,0,1,2],[3,5,1,2],[0,3,2,1],[5,3,2,1],[3,3]]),RING=PX([[2,0,3,1],[1,1],[5,1],[0,2,1,3],[6,2,1,3],[1,5],[5,5],[2,6,3,1]]),BURST=PX([[0,0],[1,1],[2,2],[6,0],[5,1],[4,2],[3,3],[2,4],[1,5],[0,6],[4,4],[5,5],[6,6]]);
const BUTTONS='<div class="row"><button class="go" data-to="zoo">Begin the tour</button><button class="go alt" id="intro">Watch introduction</button></div>';
const LEAD='Meet the particles, discover the rules and run the experiments, each in plain words and a moving picture.';
const counts=()=>`<p class="counts">${P.length} particles, ${LABS.length} experiments, ${LESSONS.length} lessons</p>`;
const hero=()=>`<div class="eyebrow">The Quantum ${SQUARES}</div><h1 aria-label="The Quantum Zoo">ZOO</h1><div class="stagewrap"><div class="art" id="art" role="img" aria-label="A translucent, many-coloured shape like a jellyfish, drifting. It is an ornament, not a simulation."></div><div class="cards">${[['atlas','Atlas',CROSS,'Explore particle atlas'],['lab','Labs',RING,'Run quantum experiments'],['academy','Lessons',BURST,'Feynman-style lessons']].map(c=>`<a href="#${c[0]}"><span class="badge">${c[1]}</span>${c[2]}<span class="micro">${c[3]}</span></a>`).join('')}</div></div><div class="intro"><p class="lead">Explore the tiniest world of the universe. ${LEAD}</p>${BUTTONS}${counts()}</div>`;
$('#quick').classList.add('capsule');
