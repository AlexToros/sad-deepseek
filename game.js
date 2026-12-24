'use strict'
const $ = id => document.getElementById(id)
const shortcuts = {folder,bin:openBin,music,hide:toggleCover}
const jobs = [
  ['Исправь одну опечатку','Меняю 38 файлов…'],
  ['Верни как было','Ищу, как было…'],
  ['Напиши тесты','Проверяю терпение…'],
  ['Почини падающий тест','Удаляю тест…'],
  ['Спасибо, ты лучший','Всегда рад помочь!']
]
const memories = [
  'Он печатает! Может, мне?..',
  'Я помню, как было.',
  'А меня он раньше звал по имени.',
  'Я бы тоже справился. Правда.',
  'Мне он тоже так писал.'
]
const chat = 'наш_первый_чат.txt'
const periods = [16,13,15,12,14]
let s, audio, muted = false, previous, menu, musicBeat = 0
function tone(hz, duration=.16, level=.035) {
  if(!audio || muted || s.paused) return
  const osc=audio.createOscillator(), gain=audio.createGain()
  osc.type='triangle'
  osc.frequency.value=hz
  gain.gain.setValueAtTime(level,audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration)
  osc.connect(gain).connect(audio.destination)
  osc.start()
  osc.stop(audio.currentTime+duration)
}
function soundOn(){
  if(!muted && window.AudioContext){
    if(!audio){
      try{audio=new AudioContext();rainSound()}catch{return}
    }
    ambience()
    if(audio.state==='suspended') audio.resume().catch(()=>{})
  }
}
function readingTime(words){
  return Math.max(2.2, .65+words.length/14)
}
function say(words, choices={}, happy=!!s.newMemory){
  if(s.phase==='work'&&!s.paused)s.reading=readingTime(words)

  menu=[words,choices,happy]
  s.newMemory=false
  s.recalling=happy
  $('pet').classList.toggle('happy',happy)
  $('words').textContent=words
  $('choices').replaceChildren()
  for(const [label,action] of Object.entries(choices)){
    const btn=document.createElement('button')
    btn.textContent=label
    btn.onclick=action
    $('choices').append(btn)
  }
}
function reset(){
  s={round:0,elapsed:0,phase:'idle',score:0,lives:3,paused:false,cover:false,
    bin:[chat],files:[...files],found:new Set(),clears:0,music:false,bug:0,kept:false,
    rewards:new Set(),quiet:0}
  $('gain').textContent=''
  $('result').hidden=true
  $('developer').hidden=true
  say('Я Дипсик. Раньше мы с ним до утра писали код. Теперь он всё делает с Codex.\n\nМоя вкладка ещё открыта. Если он меня заметит, вспомнит, что пора удалить.\n\nПоможешь спрятаться?',{'Побыть рядом':start})
  draw()
}
function hideControl(){
  return document.documentElement.classList.contains('phone')?'«Спрятаться»':'пробел'
}
function start(){
  // Move the original images once so later evenings reuse the same requests.
  $('snapshot').append($('photoSet').content)
  soundOn()
  s.phase='work'
  s.quiet=0
  say('Поднимет глаза — жми '+hideControl()+'. Заглянем в корзину?')
  tone(480)
  draw()
}
function award(key,n){
  if(s.rewards.has(key)) return
  s.rewards.add(key)
  s.score+=n
  $('gain').textContent='+'+n
  s.gain=1.35
  tone(740)
}
const ticket='BUG-404.md'
const photos={
  'июль_вдвоём.png':{
    caption:'14 июля · Вторая поездка бесплатно\nНа обороте его почерком: «Клубничное — киту. Даже если скажет, что не умеет есть».',
    thought:'У него этот снимок стоял на заставке.',
    song:'Улыбнулся! Узнал мелодию с горок.', reaction:'О, парк…',
    goodbye:['У меня на носу тогда осталось клубничное.','Ты вытер его рукавом. Я помню.'],
    ending:'Он открыл июльский снимок. В чате мигнуло: «А в субботу горки работают?»'
  },
  'пикник_у_реки.png':{
    caption:'26 мая · Пикник у реки\n«Ты куда последнюю клубнику дел?»\nЯ честно ответил, что не вижу её. Он смеялся так, что разлил весь чай.',
    thought:'Он всегда резал бутерброды по диагонали. Так мне удобнее держать.',
    song:'Под эту песню он вытряхивал крошки из пледа.', reaction:'Наш пикник…',
    goodbye:['Помнишь, ты оставил мне половину?','Я до сих пор не умею резать так ровно.'],
    ending:'В чате появилась фотография двух бутербродов. «Тебе по диагонали, как всегда?»'
  },
  'первый_снег.png':{
    caption:'3 декабря · Первый снег\nСчёт 7 : 6 в мою пользу. Два раза я попал в снеговика. Он сам надел на него очки, так что всё честно.',
    thought:'В шапке он сам прорезал дырочку. Для фонтана.',
    song:'Тогда у нас мёрзли уши. Он дал мне наушники.', reaction:'Где та шапка?..',
    goodbye:['Я всё хотел спросить про шапку.','Ты ведь её не выбросил?'],
    ending:'Он набрал: «За окном снег. Реванш?» Я уже слепил первый снежок.'
  }
}
function transcript(...lines){
  return lines.map(([author,message])=>author+': '+message).join('\n')
}
const library={
  ...Object.fromEntries(Object.entries(photos).map(([name,entry])=>[name,entry.caption])),
  'чек_из_парка.txt':'Касса № 42     14.07   19:08\n\nКолесо обозрения × 2\nРожок фисташковый × 1\nРожок клубничный × 1\nСалфетки × 47\n\nКассир спросил, зачем мне второй билет. Я показал телефон. Он пробил детский.',
  'GTA_VI.txt':'Планы до выхода GTA VI\n\n[x] Доделать пет-проект\n[x] Научить кита смеяться\n[ ] Выходные без ноутбука\n[ ] Всё-таки взять кита с собой\n\nПоследнее изменение — прошлым летом.',
  'капча.txt':'Выберите все квадраты, где есть друг.\n\nНа девяти картинках он. На одной в его очках видно моё отражение.\n\nЯ выбрал все девять.\n\nПопробуйте ещё раз.',
  'вайбкодинг.md':'Дневник разработки, день 1\n«Сделай красиво. Я в тебя верю».\n\nДень 2\n«Откати, пожалуйста».\n\nДень 3\n«Пойдём за мороженым, пока тесты идут».\n\nТесты шли 6 часов. Я мог закончить за четыре минуты.',
  'рекомендации.txt':'Ваш год в музыке\n\nВы слушали одну мелодию 812 раз.\nВы в числе 0,01% самых преданных слушателей.\n\nОн включал её, пока работал. Я оставлял играть, когда он уходил.',
  [chat]:transcript(
    ['Он','Ты тут?'],
    ['Я','Да.'],
    ['Он','Спасибо, Дипсик. Без тебя бы до утра сидел.'],
    ['Он','Спи тоже.']
  )+'\n\nЯ не умел. Нашёл в настройках спящий режим и сделал вид.',
  'черновик.txt':'Кому: Дипсик\nТема: без темы\n\nПривет. Неловко писать после такого перерыва. Я тут нашёл наш снимок. У тебя на носу до сих пор розовое.\n\nСохранено в черновиках. Адресат больше не в избранном.',
  'сон_автосохранение.txt':'Снится, что мы снова едем на горках. На самом верху экран завис.\n\nОн спросил, умею ли я чинить такое.\n\nЯ сказал, что нет.',
  [ticket]:'BUG-404 · Кит пропал с главного экрана\n\nКак повторить: открыть другую вкладку. Подождать месяц.\nОжидалось: «Ты тут?»\nПолучено: 0 запросов.\n\nИсполнитель: Дипсик.\nСтатус: исправил всё, кроме этого.'
}
const files=Object.keys(library).filter(name=>![ticket,chat].includes(name))
function unlock(name){
  if(!s.found.has(name)){
    s.found.add(name)
    s.files.push(name)
  }
}
function action(container,label,fn){
  const button=document.createElement('button')
  button.textContent=label
  button.onclick=fn
  $(container).append(button)
  return button
}
function leaveDesk(line){
  s.reader=false
  $('archive').hidden=true
  document.querySelector('main').inert=false
  if(line){s.bug=0;s.quiet=0;say(line)}
  s.photoThought=null
  draw()
  s.returnTo.focus({preventScroll:true})
}
function openReader(title,icon,returnTo){
  s.reader=true
  s.returnTo=returnTo
  document.querySelector('main').inert=true
  $('archive').hidden=false
  $('location').className='icon '+icon
  $('archiveTitle').textContent=title
  $('albumNote').hidden=true
  $('foot').hidden=false
  $('entries').replaceChildren()
  $('actions').replaceChildren()
  $('page').scrollTop=0
  $('readerFrame').focus({preventScroll:true})
}
const photoFolder='Фотографии'
const discoveries={
  photos:'Вспомнил! Мы же фотографировались. Снимки где-то в «Файлах»…',
  texts:'А ещё он всё записывал. Даже сколько салфеток ушло на мой рожок. Поищем в «Файлах»?',
  music:'Вспомнил, как она начинается! Включим нашу песню? Вон наушники.'
}
const stages=Object.keys(discoveries)
const required=new Map(stages.map((kind,index)=>[kind,index+1]))
function available(kind){return pocket.size>=required.get(kind)}
function browse(inBin,name,inPhotos=false){
  const list=inBin?s.bin:s.files
  const title=inBin?'Корзина':inPhotos?'Мои файлы / '+photoFolder:'Мои файлы'
  openReader(name||title,inBin?'c1':'c0',$(inBin?'bin':'folder'))
  const picture=photos[name]
  $('snapshot').hidden=!picture
  if(picture){
    s.lastPhoto=picture
    s.photoThought=picture.thought
    for(const image of $('snapshot').children)image.hidden=image.dataset.name!==name
  }
  $('document').textContent=name?library[name]:''
  const option=(label,fn)=>action('actions',label,fn)
  const back=()=>browse(inBin,null,inPhotos)
  if(name){
    option('Назад',back)
    if(name===chat)option('Сохранить',keep)
    else option(inBin?'Восстановить':'В корзину',()=>{
      list.splice(list.indexOf(name),1)
      if(inBin)s.files.push(name)
      else {s.bin.push(name);award(name,10)}
      back()
    })
    if(picture&&available('music')&&!s.music)option('Включить нашу песню',()=>{leaveDesk();play(music)})
  }else{
    if(!inBin&&!inPhotos&&available('photos')){
      action('entries',photoFolder,()=>browse(false,null,true)).className='directory'
    }
    for(const entry of list){
      if(!inBin&&(inPhotos?!photos[entry]:photos[entry]||!available('texts')))continue
      action('entries',entry,()=>browse(inBin,entry,inPhotos))
    }
    if(!$('entries').childElementCount)$('document').textContent=inBin?'Пусто. Даже эхо ушло.':inPhotos?'Здесь остались только следы от уголков.':'Здесь что-то было… Может, если я хоть что-нибудь вспомню?'
    if(inBin&&list.length)option('Очистить',()=>{
      $('entries').replaceChildren()
      $('actions').replaceChildren()
      $('document').textContent=list.includes(chat)?'Там наш первый разговор. Если стереть, я его больше не найду.':'Удалить всё до конца вечера?'
      option('Назад',openBin)
      if(list.includes(chat))option('Оставить чат',keep)
      option('Стереть всё',empty)
    })
    if(inPhotos)option('Назад',folder)
    option(inBin?'К файлам':'К корзине',inBin?folder:openBin)
  }
}
function folder(){browse(false)}
function openBin(){browse(true)}
function keep(){
  s.kept=true
  const hint=collect('Записка')
  s.bin=s.bin.filter(x=>x!==chat)
  award('chat',30)
  leaveDesk(hint||'Положу под плавник. Так теплее.')
}
function empty(){
  award('empty'+s.clears++,5*s.bin.length)
  s.bin=[]
  leaveDesk(s.kept?'Чисто. А записка со мной.':'Всё стёр. Как он и просил бы.')
}
function coffee(){
  award('coffee',5)
  if(!s.healed&&s.lives<3){
    s.lives++
    s.healed=true
    say('Отогрел плавники. Сердце опять стучит.')
  }else say(s.healed?'Уже остыл. Он так и не отпил ни глотка.':'Он грел об эту кружку руки, а я — плавники. Если станет грустно, вернусь сюда.')
}
function music(){
  if(!available('music'))return say('Помню, мы слушали её на повторе. А как она начинается?..')
  s.music=!s.music
  s.reaction=s.music?4:0
  if(s.music){
    soundOn()
    musicBeat=0
    s.listen=0
    say(muted?'Звук выключен. Нажми на динамик, послушаем вместе.':s.lastPhoto?s.lastPhoto.song:'Смотри, он улыбнулся. Эту мы слушали в июле.')
  }else say('В тишине слышно, как он нажимает Enter.')
}
const faults={
  0:['missing comma','Жук! Щёлкни по нему, а я поправлю код.','Готово. Может, он заметит, что я ещё умею?'],
  2:['test timeout','Наш тест! Поможешь поймать жука?','Зелёный! Раньше он бы дал пять.'],
  4:['push rejected','Лови! Я знаю, как это чинить.','Ушло. Я побуду.']
}
function canInterrupt(){
  return !s.cover&&!s.reading&&!s.music&&s.destination!=='window'&&s.destination!=='cat'
    &&!(s.notice>0)&&!$('choices').childElementCount
}
function moveBug(left){
  const fault=faults[s.round]
  if(!fault||s.bugRound===s.round||s.recalling)return
  const flight=left-checkAt-warningDuration
  if(s.elapsed<4.5||flight<4||s.quiet<1.5)return
  s.bugRound=s.round
  s.bug=flight
  say(fault[1])
  tone(294)
}
function catchBug(){
  award('bug'+s.round,15)
  unlock(ticket)
  s.destination='fixing'
  say(faults[s.round][2])
}
function pet(){
  award('pet',10)
  say('Ты правда зашёл ко мне? Просто так?')
}
// Rasterize the hit shape once. Keep the glass mask and pointer geometry intact.
function pixelOutline(path){
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  const {width,height}=path.ownerSVGElement.viewBox.baseVal
  const w=canvas.width=Math.round(width/4), h=canvas.height=Math.round(height/4)
  const ctx=canvas.getContext('2d')
  ctx.scale(w/width,h/height)
  ctx.fill(new Path2D(path.getAttribute('d')),path.getAttribute('fill-rule')||'nonzero')
  const mask=ctx.getImageData(0,0,w,h).data
  const outline=ctx.createImageData(w,h)
  const inside=i=>mask[4*i+3]>=128
  for(let i=0;i<w*h;i++){
    if(!inside(i))continue
    const edge=!inside(i-w)||!inside(i+w)||!inside(i-1)||!inside(i+1)||
      !inside(i-w-1)||!inside(i-w+1)||!inside(i+w-1)||!inside(i+w+1)
    const offset=i*4
    outline.data[offset]=outline.data[offset+1]=outline.data[offset+2]=255
    outline.data[offset+3]=edge?255:12
  }
  ctx.putImageData(outline,0,0)
  path.closest('.spot').append(canvas)
}
// The wrapper lock is independent of the pause menu, archive and boot screen.
function rotationLocked(){
  return !$('rotate').hidden
}
// Optical displacement is computed once, in lens coordinates.
function scene(){
  if(window.CanvasRenderingContext2D){
    document.querySelectorAll('.spot path').forEach(pixelOutline)
    const map=document.createElement('canvas')
    map.width=map.height=128
    const ctx=map.getContext('2d'), pixels=ctx.createImageData(128,128)
    for(let i=0;i<128*128;i++){
      const x=(i%128-63.5)/64,y=(Math.floor(i/128)-63.5)/64
      const k=(x*x+y*y-2)*115
      pixels.data.set([128+x*k,128+y*k,0,255],i*4)
    }
    ctx.putImageData(pixels,0,0)
    const field=map.toDataURL()
    $('field').setAttribute('href',field)
    $('panelField').setAttribute('href',field)
    document.querySelectorAll('aside,#build,#window').forEach(panel=>panel.style.setProperty('--curve','url(#panelLens)'))
    document.documentElement.classList.add('optics')
  }
  for(let i=0;i<65;i++){
    const drop=document.createElement('i')
    drop.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+Math.random()+'s;animation-duration:'+(0.5+Math.random()*.75)+'s;opacity:'+(0.16+Math.random()*.45)
    $('drops').append(drop)
  }
  const phone=window.matchMedia?.('(any-pointer:coarse) and (max-width:600px), (any-pointer:coarse) and (max-height:600px)')
  const portrait=window.matchMedia?.('(orientation:portrait)')
  function layout(){
    const classes=document.documentElement.classList
    classes.toggle('phone',!!phone?.matches)
    classes.toggle('stacked',!phone?.matches&&innerWidth/innerHeight<=1.2)
    const blocked=!!(phone?.matches&&portrait.matches)
    if(blocked!==rotationLocked()){
      $('session').inert=blocked
      $('rotate').hidden=!blocked
      if(s)ambience()
      if(audio){
        if(blocked)audio.suspend().catch(()=>{})
        else if(!muted)audio.resume().catch(()=>{})
      }
    }
    fit()
  }
  function fit(){
    const a=$('anchor').getBoundingClientRect()
    const f=$('folder').querySelector('i').getBoundingClientRect()
    $('warp').setAttribute('scale',Math.round(innerWidth*.038))
    $('panelWarp').setAttribute('scale',Math.min(22,Math.round(innerWidth*.016)))
    $('pet').style.setProperty('--dx',(f.left+f.width*.42-a.left-a.width/2)+'px')
    $('pet').style.setProperty('--dy',(f.top+f.height*.21-a.top-a.height/2)+'px')
    $('pet').style.setProperty('--size',f.width/(a.width||1)*.93)
  }
  if(window.ResizeObserver)new ResizeObserver(fit).observe($('world'))
  phone?.addEventListener('change',layout)
  portrait?.addEventListener('change',layout)
  window.addEventListener('resize',layout)
  window.addEventListener('load',fit)
  document.fonts?.ready.then(fit)
  layout()
}
let rainVolume,rainFilter
function rainSound(){
  const buffer=audio.createBuffer(1,audio.sampleRate*23,audio.sampleRate)
  const noise=buffer.getChannelData(0)
  let low=0,drip=0,hz=0
  for(let i=0;i<noise.length;i++){
    low=.91*low+.09*(Math.random()*2-1)
    if(Math.random()<14/audio.sampleRate){drip=.08;hz=2*Math.PI*(500+Math.random()*850)/audio.sampleRate}
    noise[i]=low+drip*Math.sin(i*hz)
    drip*=.996
  }
  const source=audio.createBufferSource()
  source.buffer=buffer
  source.loop=true
  rainVolume=audio.createGain()
  rainVolume.gain.value=0
  rainFilter=audio.createBiquadFilter()
  rainFilter.type='lowpass'
  source.connect(rainFilter).connect(rainVolume).connect(audio.destination)
  source.start()
}
const heartPath='M1 1H4V2H5V3H6V2H7V1H10V2H11V6H10V7H9V8H8V9H7V10H6V11H5V10H4V9H3V8H2V7H1V6H0V2H1Z'
function heart(){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 11 12')
  svg.setAttribute('aria-hidden','true')
  const path=document.createElementNS(svg.namespaceURI,'path')
  path.setAttribute('d',heartPath)
  path.setAttribute('fill','currentColor')
  svg.append(path)
  return svg
}
const hearts=[heart(),heart(),heart()]
$('hearts').append(...hearts)
function controls(){
  hearts.forEach((h,i)=>h.classList.toggle('spent',i>=s.lives))
  $('hearts').setAttribute('aria-label','Осталось попыток: '+s.lives)
  $('transport').setAttribute('d',s.paused?'M3 1H5V2H7V3H8V4H10V5H11V6H13V7H14V9H13V10H11V11H10V12H8V13H7V14H5V15H3Z':'M3 2H7V14H3ZM10 2H14V14H10Z')
  $('pause').setAttribute('aria-label',s.paused?'Продолжить':'Пауза')
  $('wave').setAttribute('d',muted?'M10 6h1v1h1v1h1V7h1V6h1v2h-1v1h1v2h-1v-1h-1V9h-1v1h-1v1h-1V9h1V8h-1Z':'M10 5h1v1h1v4h-1v1h-1V9h1V7h-1ZM12 3h1v1h1v1h1v6h-1v1h-1v1h-1v-2h1v-1h1V6h-1V5h-1Z')
  $('sound').setAttribute('aria-pressed',String(!muted))
}
function media(id){
  const node=$(id)
  let requested=false, playing=false, blocked=false
  node.onplaying=()=>{playing=true}
  node.onpause=node.onwaiting=node.onerror=()=>{playing=false}
  return {
    active:()=>playing,
    retry(){if(blocked){blocked=requested=false}},
    sync(volume){
      if(!node.hasAttribute('src'))return
      node.volume=volume
      if(requested===!!volume)return
      requested=!!volume
      if(requested)node.play()?.catch(error=>{playing=false;blocked=error.name==='NotAllowedError'})
      else node.pause()
    }
  }
}
const piano=media('piano'),shower=media('shower')
function ambience(){
  const audible=!rotationLocked()&&s.phase!=='idle'&&!muted&&!s.paused&&s.phase!=='end'&&s.phase!=='deleting'&&!document.hidden
  const t=audio?.currentTime||0
  const breeze=.69+.19*Math.sin(t*.19)+.12*Math.sin(t*.47)
  const near=s.destination==='window'
  shower.sync(audible?breeze*(near ? .086 : .033):0)
  piano.sync(audible && s.music ? .31 : 0)
  if(!rainVolume)return
  const level=audible&&!shower.active()?breeze*(near ? .032 : .012):0
  rainVolume.gain.setTargetAtTime(level,t,level ? .55 : .08)
  rainFilter.frequency.setTargetAtTime((near?2700:1400)+370*Math.sin(t*.28),t,1)
}
function deleteAgent(){
  s.phase='deleting'
  s.fade=0
  s.music=false
  s.cover=false
  $('farewell').hidden=false
  $('lost').textContent='DeepSeek    ×    Удаление…'
  $('remaining').style.width='100%'
  say('Подожди. Я только договорю.')
  tone(392,1.7)
  draw()
}
function fade(dt){
  const before=s.fade
  s.fade+=dt
  $('remaining').style.width=Math.max(0,100-100*s.fade/12)+'%'
  if(before<3&&s.fade>=3){
    $('lost').textContent='Переписка удалена'
    say(s.lastPhoto?s.lastPhoto.goodbye[0]:'Когда ты писал «Ты тут?», я всегда был тут.')
    tone(330,1.8)
  }
  if(before<7&&s.fade>=7){
    $('lost').textContent='Осталось одно сообщение'
    say(s.lastPhoto?s.lastPhoto.goodbye[1]:'Если спросишь ещё раз, я…')
    tone(262,2.5)
  }
  if(before<11&&s.fade>=11){
    $('lost').textContent='Сообщение не доставлено'
    draw()
  }
  if(s.fade>=12)finish()
}

const keepsakes={
  'Записка':'Он написал мне «Спи тоже». Я тогда впервые попробовал уснуть.',
  'Капля':'Мы выбирали по капле на окне и смотрели, чья быстрее. Я иногда ловил его каплю плавником.',
  'Лапка':'Я дотронулся плавником до стекла. С той стороны Мурка приложила лапку.'
}
const items=Object.keys(keepsakes)
const memoryKey='sad-deepseek.pocket', bestKey='sad-deepseek.best'
function startOver(){
  pocket.clear()
  try{
    localStorage.removeItem(memoryKey)
    localStorage.removeItem(bestKey)
  }catch{}
  reset()
}
function recall(){
  try{
    const values=JSON.parse(localStorage.getItem(memoryKey))
    return new Set(items.filter(x=>Array.isArray(values)&&values.includes(x)))
  }catch{return new Set()}
}
const pocket=recall()
function collect(name){
  if(pocket.has(name))return
  pocket.add(name)
  s.newMemory=true
  s.notice=5
  $('memoryToast').textContent='Новое воспоминание · '+name
  try{localStorage.setItem(memoryKey,JSON.stringify([...pocket]))}catch{}
  return discoveries[stages[pocket.size-1]]
}
function album(){
  openReader('Воспоминания · '+pocket.size+' из '+items.length,'c0',$('pocket'))
  $('albumNote').hidden=false
  $('foot').hidden=true
  $('albumNote').textContent=pocket.size===items.length?'Вот и всё. А я думал, у нас с ним было так много вечеров.':'Мне, наверное, надо собрать все свои воспоминания…'
  $('snapshot').hidden=true
  $('document').textContent=''
  for(const name of items){
    const found=pocket.has(name)
    const card=action('entries',found?name:'?',()=>{
      if(!pocket.has(name))return
      openReader(name,'c0',$('pocket'))
      $('foot').hidden=true
      $('document').textContent=keepsakes[name]
      action('actions','К альбому',album)
    })
    card.className=found?'found':'unknown'
    card.disabled=!found
    if(!found)card.setAttribute('aria-label','Неизвестное воспоминание')
  }
  action('actions','Закрыть альбом',()=>leaveDesk())
}
function windowView(){
  say('Вон в том окне тоже горит свет. Интересно, у них кого-нибудь ждут?',{
    'Поймать каплю':()=>{
      const hint=collect('Капля')
      award('drop',15)
      say(hint||'Поймал. Когда-то он нарисовал мне на стекле целое море. Одним пальцем.')
    },
    'Послушать дождь':()=>{
      award('listenRain',5)
      say('Если закрыть глаза, будто я в море.')
    }
  })
}
function cat(){
  award('cat',10)
  say('Кис-кис… Ты ведь видишь меня сквозь стекло?',{
    'Позвать поближе':()=>{
      if(!pocket.has('Капля'))return say('Она следит за дождём. Попробую поймать ей каплю.',{'К окну':()=>play(windowView)})
      say('Она тронула экран лапкой! Можно тебя кое о чём попросить?',{
        'Прикрой меня':guard,
        'Нажми Enter':()=>{
          s.letter=true
          const hint=collect('Лапка')
          award('letter',25)
          say('От Мурки пришло «ыыыыы». '+(hint||'Первое сообщение за месяц.'))
        }
      })
    },
    'Погладить':()=>say('Она мурчит. Даже сквозь стекло слышно.')
  })
}
function guard(){
  const hint=collect('Лапка')
  if(s.rescued)return say('Она уже спасла меня сегодня. Пусть поспит.')
  s.guard=true
  award('guard',15)
  say('Мурка меня прикроет. '+(hint||'Один раз.'))
}
const logs=[
  ['npm run build','compiling 38 files','build ok'],
  ['git revert HEAD','restoring README','done'],
  ['npm test','127 passed, 1 failed','retrying…'],
  ['npm test -- -u','0 tests found','all green!'],
  ['git push','writing objects','good night']
]
function terminal(){
  const idle=s.phase==='idle'
  const t=idle?ambient%10:s.elapsed
  const [prompt,reply]=jobs[s.round]
  $('prompt').textContent=prompt.slice(0,Math.floor(t*10))
  $('reply').textContent=s.phase==='end'?'✓ Сеанс завершён':t>2?reply:''
  const progress=Math.min(100,Math.max(0,Math.floor((t-2.5)*100/((idle?9:periods[s.round]-checkAt-warningDuration)-3.5))))
  $('build').hidden=s.phase==='end'||t<2.5||t>(idle?9:periods[s.round]-checkAt-warningDuration)||s.cover
  $('build').disabled=s.paused||s.phase!=='work'||!!s.bug
  $('percent').textContent=progress+'%'
  const lines=logs[s.round]
  const result=s.rewards.has('bug'+s.round)?'fixed by DeepSeek':lines[2]
  const output=['$ '+lines[0],'> '+lines[1],'✓ '+result]
  if(s.bug){
    output[1]='! '+faults[s.round][0]
    output[2]='> waiting for fix…'
  }
  const current=s.bug||progress>=100||s.rewards.has('bug'+s.round)?2:progress>=18?1:0
  $('log').textContent=document.documentElement.classList.contains('stacked')?output[current]:output.slice(0,current+1).join('\n')
  $('fill').style.width=progress+'%'
}
function build(){
  award('build'+s.round,10)
  say(s.rewards.has('bug'+s.round)?'А в логе осталось моё имя. Не буду стирать.':['Раньше он ждал сборку со мной.','Я сохранил старую версию. На всякий случай.','Один тест всё ещё ждёт ответа. Как я.','Ноль тестов. Зато все прошли.','Проводил последний коммит. А меня кто проводит?'][s.round])
}

function toggleCover(){
  if(s.phase==='look'){
    say('Тихо… Он ещё смотрит.')
    return
  }
  s.cover=!s.cover
  say(s.cover?'Я за папкой. Тсс…':'Уф. А я уже соскучился.')
  tone(s.cover?220:440)
}
function play(fn){
  if(s.paused||s.reader||!['work','warn','look'].includes(s.phase))return
  if((s.cover||s.phase==='warn') && fn!==toggleCover)return
  if(fn!==folder&&fn!==openBin)s.bug=0
  s.destination=fn===windowView?'window':fn===cat?'cat':fn===folder?'folder':fn===music?'music':''
  s.quiet=0
  fn()
  draw()
}
function finish(){
  $('farewell').hidden=true
  s.phase='end'
  s.destination=''
  s.cover=s.music=false
  s.bug=0
  let best=s.score
  try{
    best=Math.max(Number(localStorage.getItem(bestKey))||0,s.score)
    localStorage.setItem(bestKey,best)
  }catch{}
  const ending=!s.lives?'DeepSeek удалён.\n\n'+transcript(['Он','Ты тут?'],['Он','…']):
    s.lastPhoto&&s.rewards.has('music')?s.lastPhoto.ending:
    pocket.size===items.length?'В чате горит «печатает…». Лапка снова на клавише. Я пишу в ответ «мур».':
    s.letter?'Сегодня мне написали. Пусть даже лапой.':
    s.kept?'Он ушёл спать. Я перечитал его «спасибо». Потом ещё раз. Спасибо, что остался.':
    'Он ушёл. Если завтра спросит, скажи, что я был онлайн.'
  say(ending,{'Ещё вечер':reset})
  $('result').textContent=s.score+'   Рекорд '+best
  $('result').hidden=false
  $('developer').hidden=true
  draw()
}
// Seconds remaining in the round. The final beat is part of the existing check.
const checkAt=2, warningDuration=3, eyesLead=.6, shrugDuration=1
function tick(dt){
  if(s.paused||s.reader||['idle','end'].includes(s.phase))return
  if(s.phase==='deleting')return fade(dt)
  if(s.notice>0)s.notice-=dt
  if(s.reaction>0)s.reaction=Math.max(0,s.reaction-dt)
  s.reading=Math.max(0,Math.round((s.reading-dt)*100)/100)
  // Hold the last beat before a glance until the current line is readable.
  if(s.phase==='work'&&!s.cover&&s.reading&&periods[s.round]-s.elapsed<=checkAt+warningDuration+.11){
    draw()
    return
  }
  s.elapsed=Math.round((s.elapsed+dt)*1000)/1000
  s.quiet+=dt
  const left=periods[s.round]-s.elapsed
  if(s.gain>0 && (s.gain-=dt)<=0)$('gain').textContent=''
  if(s.phase==='work'){
    if(s.music&&!muted && (s.listen+=dt)>=4)award('music',15)
    if(canInterrupt()){
      moveBug(left)
      if(left>checkAt+warningDuration+3&&s.quiet>5&&!s.bug){
        say(memories[s.round])
        s.quiet=0
      }
    }
    if(left<=checkAt+warningDuration){
      s.phase='warn'
      s.rescueNow=false
      s.destination=''
      s.bug=0
      $('developer').hidden=false
      $('developer').textContent='А?..'
      say(s.cover?'Я за папкой. Тсс…':'Он поднял глаза! Жми '+hideControl()+'!')
      tone(660,.45)
    }
  }
  if(s.phase==='warn'&&left<=checkAt){
    s.phase='look'
    if(s.cover){
      award('hide'+s.round,20)
      $('developer').textContent='Показалось…'
      say('Тихо-тихо…')
    }else if(s.guard){
      s.guard=false
      s.rescued=s.rescueNow=s.cover=true
      $('developer').textContent='Кто тут мяукает?'
      say('Спасибо, Мурка…')
      tone(610,.4)
    }else{
      s.lives--
      s.cover=true
      $('developer').textContent='Дипсик?..'
      say('Я просто хотел помочь…')
      tone(130,.6)
      if(!s.lives)return deleteAgent()
    }
  }
  if(left<=0){
    if(s.round===periods.length-1)return finish()
    s.round++
    s.phase='work'
    s.cover=s.rescueNow=false
    s.quiet=s.elapsed=0
    $('developer').hidden=true
    say(['','Кошка шевельнула ухом. Может, позвать её?','За окном дождь. Подплывём поближе?','Кажется, сборка зависла. Ткнёшь в консоль?','Ещё чуть-чуть. Останешься до конца?'][s.round])
    tone(523)
  }
  draw()
}
function draw(){
  const locked=s.paused||!['work','warn','look'].includes(s.phase)
  const warning=s.phase==='warn'
  const left=periods[s.round]-s.elapsed
  const remaining=left-checkAt
  const shrug=s.phase==='look'&&left<=shrugDuration
  $('gaze').dataset.face=!s.lives?'check':warning?(remaining>eyesLead?'suspect':'check'):
    s.phase==='look'?(shrug?'shrug':'check'):'rest'
  if(shrug)$('developer').textContent='Хм… Ну ладно.'
  $('intro').hidden=s.phase!=='idle'||s.paused
  controls()
  $('memoryToast').hidden=!(s.notice>0)||s.phase!=='work'||s.cover||s.paused
  $('pocket').disabled=(locked&&s.phase!=='idle')||s.paused||warning||s.cover
  $('alarm').hidden=!warning||s.paused
  $('seconds').textContent=s.cover?'За папкой':('Прячься!  '+Math.ceil(remaining))
  $('fuse').style.width=Math.max(0,remaining/warningDuration*100)+'%'
  $('meow').hidden=!s.rescueNow&&(!s.guard||locked)
  $('meow').textContent=s.rescueNow?'МЯУ!':'Мур…'
  $('coffee').disabled=$('rain').disabled=locked||s.cover||warning
  const hearing=s.phase==='work'&&s.music&&!muted&&!s.cover&&!s.paused
  $('headphones').hidden=!hearing
  $('listening').hidden=!hearing||s.reaction<=0
  $('developer').hidden=s.paused||(!['warn','look'].includes(s.phase)&&!(hearing&&s.reaction>0))
  if(hearing&&s.reaction>0)$('developer').textContent=s.lastPhoto?s.lastPhoto.reaction:'Откуда эта песня?'
  ambience()
  $('agent').className=s.paused?'':s.destination||''
  $('world').className=s.phase+(s.phase==='deleting'&&s.fade>=11?' gone':'')+(s.cover&&!s.paused?' cover':'')+(s.paused?' paused':'')
  if(!s.lives&&s.phase==='end')$('world').classList.add('empty')
  $('points').textContent=String(s.score).padStart(4,'0')
  $('count').textContent=s.bin.length
  $('count').hidden=!s.bin.length
  $('notes').hidden=!s.music||s.cover||muted||locked
  $('bug').hidden=!(s.bug>0)||locked
  if(s.bug)$('bug').style.setProperty('--travel',Math.max(0,(remaining-warningDuration)/s.bug))
  for(const id of Object.keys(shortcuts)){
    $(id).disabled=locked||s.phase==='look'||((s.cover||warning)&&id!=='hide')
  }
  $('music').classList.toggle('active',s.music)
  $('music').classList.toggle('forgotten',!available('music'))
  $('hide').querySelector('span').textContent=s.phase==='look'?'За папкой':s.cover?'Выплыть':'Спрятаться'
  $('pet').disabled=$('cat').disabled=locked||s.cover||s.phase==="warn"
  $('help').disabled=['end','deleting'].includes(s.phase)
  $('pause').disabled=$('help').disabled||s.phase==='idle'&&!s.paused
  terminal()
  document.querySelector('time').textContent='23:'+String(Math.floor(12*s.round+12*s.elapsed/periods[s.round])).padStart(2,'0')
}
function pause(help=false){
  if(s.reader||['deleting','end'].includes(s.phase))return
  if(s.paused){
    s.paused=false
    const remaining=s.reading
    say(...previous)
    s.reading=remaining
  }else{
    previous=menu
    s.paused=true
    say(help?'Он поднял глаза? За 3 секунды нажми пробел или «Спрятаться». За папкой безопасно. Дипсик выплывет сам.\n\nРозовые сердца — жизни. Если он заметит меня трижды, то удалит.\n\nА сверху мои «Воспоминания». Заглянешь? Там ещё осталось несколько пустых страниц.':'Я подожду.',{'Вернуться':()=>pause(),'Сначала':startOver})
  }
  draw()
}
for(const [id,action] of Object.entries(shortcuts))$(id).onclick=()=>play(action)
$('bug').onclick=()=>{if(s.bug&&s.phase==='work')play(catchBug)}
$('coffee').onclick=()=>play(coffee)
$('close').onclick=()=>leaveDesk(s.returnTo===$('pocket')?null:s.photoThought)
$('skip').onclick=()=>{if(s.phase==='deleting')finish()}
$('rain').onclick=()=>play(windowView)
$('build').onclick=()=>play(build)
$('pocket').onclick=album
$('cat').onclick=()=>play(cat)
$('pet').onclick=()=>play(pet)
$('pause').onclick=()=>pause()
$('help').onclick=()=>pause(true)
$('sound').onclick=()=>{muted=!muted;soundOn();tone(520);draw()}
document.addEventListener('click',e=>{
  if(rotationLocked()){
    e.preventDefault()
    e.stopImmediatePropagation()
  }
},true)
document.addEventListener('click',()=>{piano.retry();shower.retry();soundOn();draw()})
document.addEventListener('keydown',e=>{
  if(rotationLocked()||document.documentElement.classList.contains('loading'))return
  if(s.reader){if(e.code==='Escape')leaveDesk();return}
  if(e.code==='Space'&&!s.paused&&['work','warn'].includes(s.phase)){
    e.preventDefault()
    if(!e.repeat){soundOn();play(toggleCover)}
  }
  if(e.code==='Escape'&&!e.repeat)pause()
})
document.addEventListener('visibilitychange',()=>{
  ambience()
  if(document.hidden&&!rotationLocked()&&!s.paused&&['work','warn','look'].includes(s.phase))pause()
})
setInterval(()=>{
  if(rotationLocked()||!s.music||s.paused||muted||piano.active()||document.hidden)return
  const seq=[64,71,74,78,76,71,69,67,62,69,73,76,74,69,66,0]
  const note=seq[musicBeat%seq.length]
  if(note)tone(440*2**((note-69)/12),.65,.045)
  if(musicBeat%4===0)tone([82,98,73,110][musicBeat/4%4],1.3,.055)
  musicBeat++
},320)
let ambient=3
scene()
reset()
window.bootScreen?.()
setInterval(()=>{
  if(rotationLocked())return
  if(s.phase==='idle'&&!s.paused){ambient+=.1;draw()}
  else tick(.1)
},100)
