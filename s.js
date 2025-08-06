const titleScreen = document.getElementById("titleScreen");
const startBtn = document.getElementById("startBtn");
const statsScreen = document.getElementById("statsScreen");
const timeValue = document.getElementById("time");
const lolsValue = document.getElementById("lols");

let cell = 24;

let area = {h:cell*10, w:cell*20, lft:0, btm:0, el:document.getElementById("area")};

let boshy = {
	h: cell,
	w: cell,
	lft: 0,
	btm: 0,
	goLeft: 0,
	goRight: 0,
	goUp: 0,
	dir: 0,
	loled: 0,
	el: document.getElementById("boshy")
}

let blocks = [];
let spikes = [];
let pewpews = [];
let movables = [];

let x = 0;
let y = 0;

let lvl = {
	"0,0": [
		"####################",
		"#-------------------",
		"#-------------------",
		"#------------------#",
		"#------------------#",
		"#------------#-----#",
		"#------------------#",
		"#------^^^---------#",
		"#------###---------#",
		"####################"
	],
	"1,0": [
		"########v-##########",
		"#####----------v---#",
		"-###-------##------v",
		"--#-----------------",
		"--v----##------#----",
		"--------------------",
		"^------------------^",
		"#--^-^-------------#",
		"#--###-----------^##",
		"#########--#########"
	],
	"1,1": [
		"####################",
		"#------------------#",
		"v------------------#",
		"-------------------#",
		"-------------------#",
		"-------------------#",
		"^------------------#",
		"#------------------#",
		"#------------------#",
		"#########--#########"
	],
	"1,-1": [
		"#########--#########",
		"#------------------#",
		"#------------------#",
		"#------------------#",
		"#------------------#",
		"#------------------#",
		"#------------------#",
		"#------------------#",
		"#^^^^^^^^^^^^^^^^^^#",
		"####################"
	]
}
let img = [
	"img/earth.png", // 0
	"img/spike.png", // 1
	"img/pewpew.png" // 2
]
let snd = [
	new Audio("snd/title-screen.mp3"), // 0
	new Audio("snd/title-screen.mp3"), // 1
	new Audio("snd/title-screen.mp3"), // 2
	new Audio("snd/title-screen.mp3"), // 3
	new Audio("snd/title-screen.mp3"), // 4
	new Audio("snd/title-screen.mp3"), // 5
	new Audio("snd/title-screen.mp3"), // 6
	new Audio("snd/title-screen.mp3"), // 7
	new Audio("snd/wow-inside.mp3") // 8
]

class Thing{
	constructor(lft, btm, src){
		this.h = cell;
		this.w = cell;
		this.lft = lft * cell;
		this.btm = btm * cell;

		this.el = document.createElement("img");
		this.el.src = src;
		this.el.classList.add("thing");
		this.el.style.position = "absolute";
		this.el.style.left = `${this.lft}px`;
		this.el.style.bottom = `${this.btm}px`;
		area.el.appendChild(this.el);
	}
}

let tenms = 0;
let seconds = 0;
let minutes = 0;
let hours = 0;
let lols = 0;

let interval;
let stop = true;

function keydown(event){
	switch(event.code){
		case "KeyA":
		case "ArrowLeft":
			boshy.goLeft = true;
			boshy.dir = 0;
			boshy.el.style.transform = "scaleX(-1)";
			break;
		case "KeyD":
		case "ArrowRight":
			boshy.goRight = true;
			boshy.dir = 1;
			boshy.el.style.transform = "";
			break;
		case "KeyW":
		case "ArrowUp":
			boshy.goUp = true;
			break;
		case "KeyP":
			start();
			break;
		case "KeyQ":
			lol();
			break;
		case "KeyR":
			if(titleScreen.style.display === "none"){
				start();
			}
			break;
		case "Escape":
			openTitleScreen();
			break;
		case "Enter":
			if(titleScreen.style.display !== "none"){
				startBtn.classList.add("selected");
			}
			break;
		case "Backquote":
			if(titleScreen.style.display === "none"){
				openStatsScreen();
			}
			break;
		case "Digit1":
		case "Digit2":
		case "Digit3":
		case "Digit4":
		case "Digit5":
		case "Digit6":
		case "Digit7":
		case "Digit8":
		case "Digit9":
			snd[event.key - 1].paused
			? snd[event.key - 1].play()
			:(
				snd[event.key - 1].pause(),
				snd[event.key - 1].currentTime = 0
			)
			snd[event.key - 1].loop = true;
			break;
	}
}
function keyup(event){
	switch(event.code){
		case "KeyA":
		case "ArrowLeft":
			boshy.goLeft = false;
			break;
		case "KeyD":
		case "ArrowRight":
			boshy.goRight = false;
			break;
		case "KeyW":
		case "ArrowUp":
			boshy.goUp = false;
			break;
		case "Enter":
			if(titleScreen.style.display !== "none"){
				startBtn.classList.remove("selected");
				start();
			}
	}
}
function loadLvl(num){
	blocks = [];
	spikes = [];
	movables = [];
	area.el.querySelectorAll(".thing").forEach(thing => thing.remove());
	for(let y = 0; y < lvl[num].length; y++){
		for(let x = 0; x < lvl[num][y].length; x++){
			let ay = lvl[num].length - 1 - y;
			let char = lvl[num][y][x];
			if(char === "#"){
				let oneBlock = new Thing(x, ay, img[0]);
				blocks.push(oneBlock);
			}
			if("^v><".includes(char)){
				let oneSpike = new Thing(x, ay, img[1]);
				if(char === "v") oneSpike.el.style.transform = "rotate(180deg)";
				if(char === ">") oneSpike.el.style.transform = "rotate(90deg)";
				if(char === "<") oneSpike.el.style.transform = "rotate(-90deg)";
				spikes.push(oneSpike);
			}
		}
	}
}
function start(){
	loadLvl(`${x},${y}`);
	titleScreen.style.display = "none";
	statsScreen.style.display = "none";

	area.el.style.display = "block";

	boshy.el.style.display = "";
	boshy.el.style.transform = "";
	boshy.loled = false;
	boshy.lft = area.lft + cell;
	boshy.btm = area.btm + cell;
	boshy.dir = 1;

	boshy.el.style.left = `${boshy.lft}px`;
	boshy.el.style.bottom = `${boshy.btm}px`;

	stop = false;
	clearInterval(interval);
	interval = setInterval(() => { //play time
		++tenms;
		if(tenms === 100){
			tenms = 0;
			++seconds;
		}
		if(seconds === 60){
			seconds = 0;
			++minutes;
		}
		if(minutes === 60){
			minutes = 0;
			++hours;
		}
		let {leftSide, rightSide, topSide, bottomSide} = ab(boshy, blocks);
////////////////////////BOSHY////////////////////////
		if(!boshy.loled && !stop){
			if(boshy.goLeft && !leftSide){
				boshy.lft -= 3;
			}
			if(boshy.goRight && !rightSide){
				boshy.lft += 3;
			}
			if(boshy.goUp && !topSide){
				boshy.btm += 3;
			}
			if(!boshy.goUp && !bottomSide){
				boshy.btm -= 3;
			}
			if(collision(boshy, spikes)){
				lol();
			}
			if(boshy.lft === area.lft - boshy.w){
				boshy.lft = area.w - boshy.w;
				loadLvl(`${--x},${y}`);
			}
			if(boshy.lft === area.w){
				boshy.lft = area.lft;
				loadLvl(`${++x},${y}`);
			}
			if(boshy.btm === area.h - boshy.h){
				boshy.btm = area.btm;
				loadLvl(`${x},${++y}`);
			}
			if(boshy.btm === area.btm - boshy.h){
				boshy.btm = area.h - boshy.h;
				loadLvl(`${x},${--y}`);
			}
		}
		boshy.el.style.left = `${boshy.lft}px`;
		boshy.el.style.bottom = `${boshy.btm}px`;
	}, 10)
}
function lol(){
	if(!boshy.loled && !stop){
		boshy.loled = true;
		++lols;
		boshy.el.style.display = "none";
		delete boshy.lft;
		delete boshy.btm;
	}
}
function collision(a, b){
	for(let i = 0; i < b.length; i++){
		if(
			a.lft > b[i].lft - a.w &&
			a.lft < b[i].lft + b[i].w &&
			a.btm > b[i].btm - a.h &&
			a.btm < b[i].btm + b[i].h
		) return true
	}
}
function ab(a, b){
	let leftSide = false;
	let rightSide = false;
	let topSide = false;
	let bottomSide = false;
	for(let i = 0; i < b.length; i++){
		if(
			a.lft === b[i].lft + b[i].w &&
			a.btm < b[i].btm + b[i].h &&
			a.btm > b[i].btm - a.h
		) leftSide = true
		if(
			a.lft === b[i].lft - a.w &&
			a.btm < b[i].btm + b[i].h &&
			a.btm > b[i].btm - a.h
		) rightSide = true
		if(
			a.btm === b[i].btm - b[i].h &&
			a.lft > b[i].lft - a.w &&
			a.lft < b[i].lft + b[i].w
		) topSide = true
		if(
			a.btm === b[i].btm + b[i].h &&
			a.lft > b[i].lft - a.w &&
			a.lft < b[i].lft + b[i].w
		) bottomSide = true
	}
	return{leftSide, rightSide, topSide, bottomSide};
}
function openTitleScreen(){
	if(titleScreen.style.display === "none"){
		stop = true;
		clearInterval(interval);
		area.el.style.display = "none";
		statsScreen.style.display = "none";
		titleScreen.style.display = "";
	}
}
function openStatsScreen(){
	statsScreen.style.display === "none"
	?(
		stop = true,
		clearInterval(interval),
		area.el.style.display = "none",
		titleScreen.style.display = "none",
		statsScreen.style.display = "flex",
		lolsValue.textContent = lols,
		timeValue.textContent = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
	)
	:(
		stop = false,
		start()
	)
}

startBtn.addEventListener("click", start);

document.addEventListener("keydown", keydown);
document.addEventListener("keyup", keyup);
boshy.el.addEventListener("mouseenter", lol);