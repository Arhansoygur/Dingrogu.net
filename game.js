// ===== STAR BACKGROUND =====
const canvas=document.getElementById("stars");
const ctx=canvas.getContext("2d");
canvas.width=window.innerWidth;
canvas.height=window.innerHeight;

let stars=[];
for(let i=0;i<200;i++){
stars.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:Math.random()*2});
}

function drawStars(){
ctx.clearRect(0,0,canvas.width,canvas.height);
ctx.fillStyle="white";
stars.forEach(s=>{
ctx.beginPath();
ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
ctx.fill();
s.y+=0.3;
if(s.y>canvas.height)s.y=0;
});
requestAnimationFrame(drawStars);
}
drawStars();

// ===== PLAYER =====
let player={
baseHP:100,baseATK:10,baseDEF:5,
hp:100,level:1,xp:0,credits:200,
crit:0.1,
inventory:[],
equipment:{weapon:null,armor:null,gadget:null},
skills:{power:0,fortitude:0,precision:0}
};

let enemy={};
scaleEnemy();

// ===== ENEMY =====
function scaleEnemy(){
enemy={
name:"Raider",
maxHP:80+player.level*20,
hp:80+player.level*20,
atk:10+player.level*5,
def:5+player.level*2,
xpReward:40,
creditReward:30,
isBoss:false
};
}

// ===== STATS =====
function getStats(){
let atk=player.baseATK;
let def=player.baseDEF;
let crit=player.crit;

if(player.equipment.weapon==="Darksaber"){atk+=30;crit+=0.1;}
if(player.equipment.armor==="Beskar"){def+=12;}
if(player.equipment.gadget==="Jetpack"){crit+=0.15;}

atk+=player.skills.power*2;
def+=player.skills.fortitude*2;
crit+=player.skills.precision*0.02;

return{atk,def,crit};
}

// ===== UI =====
function updateUI(){
let s=getStats();
document.getElementById("stats").innerHTML=
`HP: ${player.hp}/${player.baseHP}<br>
ATK: ${s.atk}<br>
DEF: ${s.def}<br>
LVL: ${player.level}<br>
Credits: ${player.credits}`;

document.getElementById("enemyArea").innerHTML=
`${enemy.name}<br>
HP: ${enemy.hp}/${enemy.maxHP}`;

renderInventory();
renderEquipment();
renderSkills();
}

function renderInventory(){
let inv=document.getElementById("inventory");
inv.innerHTML="";
player.inventory.forEach((item,i)=>{
let rarityClass=item.rarity||"common";
inv.innerHTML+=`<span class="${rarityClass}">${item.name}</span>
<button onclick="equipItem(${i})">Equip</button><br>`;
});
}

function renderEquipment(){
document.getElementById("equipment").innerHTML=
`Weapon: ${player.equipment.weapon||"None"}<br>
Armor: ${player.equipment.armor||"None"}<br>
Gadget: ${player.equipment.gadget||"None"}`;
}

function renderSkills(){
document.getElementById("skills").innerHTML=
`Power (${player.skills.power}) <button onclick="upgradeSkill('power')">+</button><br>
Fortitude (${player.skills.fortitude}) <button onclick="upgradeSkill('fortitude')">+</button><br>
Precision (${player.skills.precision}) <button onclick="upgradeSkill('precision')">+</button>`;
}

// ===== COMBAT =====
function attack(){
let s=getStats();
let crit=Math.random()<s.crit;
let dmg=s.atk-enemy.def;
if(dmg<1)dmg=1;
if(crit)dmg*=2;
enemy.hp-=dmg;
playSound();

if(enemy.hp<=0){
player.credits+=enemy.creditReward;
dropLoot();
scaleEnemy();
}

enemyAttack();
updateUI();
}

function enemyAttack(){
let s=getStats();
let dmg=enemy.atk-s.def;
if(dmg<1)dmg=1;
player.hp-=dmg;
if(player.hp<=0){
alert("Defeated!");
player.hp=player.baseHP;
}
}

// ===== LOOT SYSTEM =====
function dropLoot(){
if(Math.random()<0.2){
player.inventory.push({name:"Darksaber",rarity:"legendary"});
alert("LEGENDARY DROP!");
}else{
player.inventory.push({name:"Scrap",rarity:"common"});
}
}

// ===== EQUIP =====
function equipItem(i){
let item=player.inventory[i].name;
if(item==="Darksaber")player.equipment.weapon="Darksaber";
if(item==="Beskar")player.equipment.armor="Beskar";
if(item==="Jetpack")player.equipment.gadget="Jetpack";
updateUI();
}

// ===== SHOP =====
function buyPotion(){
if(player.credits<50)return;
player.credits-=50;
player.hp+=30;
updateUI();
}

function buyBeskar(){
if(player.credits<400)return;
player.credits-=400;
player.inventory.push({name:"Beskar",rarity:"rare"});
updateUI();
}

function buyJetpack(){
if(player.credits<300)return;
player.credits-=300;
player.inventory.push({name:"Jetpack",rarity:"rare"});
updateUI();
}

// ===== SKILL =====
function upgradeSkill(type){
if(player.credits<100)return;
player.credits-=100;
player.skills[type]++;
updateUI();
}

// ===== BOUNTY =====
function bountyMission(){
if(Math.random()<0.6){
let reward=200+Math.floor(Math.random()*200);
player.credits+=reward;
alert("Mission Success! +"+reward+" Credits");
}else{
player.hp-=30;
alert("Mission Failed! -30 HP");
}
updateUI();
}

// ===== SOUND =====
function playSound(){
let audio=new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg");
audio.play();
}

updateUI();