const main = document.querySelector('#lesson');
const key = 'glingo2-module3-v1';
let saved;
try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch { saved = {}; }
function persist() {
  try { localStorage.setItem(key, JSON.stringify(saved)); }
  catch { document.querySelector('aside p').textContent = 'Хранилище недоступно. Ответы сохраняются до закрытия страницы.'; }
}
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const normalize = value => value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?]+$/, '').replace(/\s+/g,' ');
const cards = words => words.map(w => `<details class="term"><summary lang="en">${escape(w.en)}</summary><p>${escape(w.ru)} <button type="button" class="speak" data-word="${escape(w.en)}">Озвучить</button></p><p lang="en">${escape(w.example)}</p></details>`).join('');
const reading = paragraphs => paragraphs.map(p=>`<p lang="en">${escape(p.en)}</p>`).join('');
const paraphrase = 'Сверь свой ответ с текстом. Подходящие формулировки могут различаться.';
let active = 1;
let fields = new Map();
let course;

function field(id, prompt, options = {}) {
  fields.set(id, options);
  const old = escape(saved[id]?.value ?? '');
  const title = `<label for="${id}" lang="en">${escape(prompt)}</label>`;
  let input;
  if (options.choices) {
    input = `<select id="${id}"><option value="">Select an answer</option>${options.choices.map(c=>`<option${old===escape(c)?' selected':''}>${escape(c)}</option>`).join('')}</select>`;
  } else if (options.open) {
    input = `<textarea id="${id}" lang="en">${old}</textarea>`;
  } else {
    input = `<input id="${id}" lang="en" autocomplete="off" spellcheck="false" value="${old}">`;
  }
  return `<div class="field">${title}${input}<output id="${id}-result" class="feedback" aria-live="polite"></output></div>`;
}
const group = (title, body, ids = []) => `<section><h2>${title}</h2>${body}${ids.length?`<div class="actions"><button class="primary" data-check="${ids.join(' ')}">Проверить</button></div>`:''}</section>`;
function practice(day, title, prefix) {
  const ids = day.extraPractice.map((_,i)=>prefix+'-'+i);
  return group(title, '<p lang="en">Complete the sentences. Use the correct form.</p>' + day.extraPractice.map((item,i)=>field(ids[i],item.prompt,{accepted:[item.answer]})).join(''),ids);
}
function recall(day, indices, prefix) {
  const ids = indices.map((_,i)=>prefix+'-'+i);
  return group('Вспомни слова', '<p lang="en">Write the English word or phrase.</p>' + indices.map((index,i)=>{
    const word = day.vocabulary[index];
    return field(ids[i], word.ru, {accepted:[word.en]});
  }).join(''), ids);
}
function render() {
  active = location.hash === '#day-2' ? 2 : 1;
  fields = new Map();
  document.querySelectorAll('nav a').forEach((a,i)=>i===active-1?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const [first, second] = course.days;
  const [ex1, ex2, ex3] = course.exercises;
  const hero = `<div class="hero"><p class="meta">День ${active} · ${active===1?'стр. 42 · 30–35 мин':'стр. 43 · 25–35 мин'}</p><h1 lang="en">${active===1?'Animals in the Air':'Understanding the story'}</h1><p>${active===1?'Слова, чтение и аудио к упражнению 1.':'Повторение, выражения и упражнения 2 и 3a.'}</p><label for="progress" id="progress-label"></label><progress id="progress"></progress></div>`;
  if (active===1) {
    main.innerHTML = hero
      + group('До чтения · № 1', `<div class="intro"><img class="image" src="./assets/animals-balloon.png" alt="Три животных в корзине воздушного шара"><p lang="en">Look at the picture and read the first sentence.</p>${reading(course.reading.slice(0,1))}${field('knowledge',ex1.items[0].prompt,{open:true,model:ex1.items[0].model})}${field('prediction','What do you expect the text to be about?',{open:true})}</div>`, ['knowledge','prediction'])
      + group('Слова на сегодня','<p>Вспомни перевод, затем раскрой слово. По кнопке можно услышать его в озвучке браузера.</p>'+cards(first.vocabulary))
      + practice(first,'Тренировка слов','day1-word')
      + recall(first,[2,4,8,0],'day1-recall')
      + group('Прочитай и послушай · № 1', `<p lang="en">Read the story, listen and check your prediction.</p><audio controls preload="metadata" src="./assets/ex1.mp3"></audio><output class="feedback" id="audio-status" aria-live="polite"></output><div class="reader">${reading(course.reading)}</div>${field('predict-check','Was your prediction right? What did you learn?',{open:true,model:ex1.items[1].model})}`,['predict-check'])
      + group('Закрепление',field('day1-finish','Write two sentences about the balloon using basket and heat.',{open:true,model:'The animals travelled in a basket. Heat helped the balloon rise.'}),['day1-finish'])
      + '<p><a href="#day-2">Перейти ко второму занятию →</a></p>';
  } else {
    const ids2 = ex2.items.map((_,i)=>'ex2-'+i);
    const ids3 = ex3.items.map((_,i)=>'ex3-'+i);
    const wordBank = [2,4,0,5,1,3].map(i=>ex3.items[i].accepted[0]);
    main.innerHTML = hero
      + recall(first,[0,1,5,6,9],'day2-recall')
      + group('Выражения из текста',cards(second.vocabulary))
      + group('Понимание текста · № 2', '<details><summary>Открыть текст со страницы 42</summary><div class="reader">'+reading(course.reading)+'</div></details><p lang="en">Choose True, False or Not stated. Then give evidence from the text or explain what information is missing.</p><ol class="items">'
        + ex2.items.map((item,i)=>'<li>'+field(ids2[i],item.prompt,{choices:['True','False','Not stated'],accepted:[item.accepted[0]],explanation:item.explanation})+field('evidence-'+i,'Evidence or missing information',{open:true,model:item.explanation})+'</li>').join('')+'</ol>',ids2.flatMap((id,i)=>[id,'evidence-'+i]))
      + group('Слова и их значения · № 3a','<p lang="en">Match each meaning to one word or phrase from the story.</p>'+ex3.items.map((item,i)=>field(ids3[i],item.prompt,{choices:wordBank,accepted:item.accepted,explanation:item.explanation})).join(''),ids3)
      + practice(second,'Примени выражения','day2-word')
      + group('Закрепление',field('day2-finish','Write a sentence using came to the conclusion or safe and sound.',{open:true,model:'The animals landed safe and sound.'}),['day2-finish']);
  }
  main.querySelector('audio')?.addEventListener('error',()=>{
    document.querySelector('#audio-status').textContent = 'Запись не загрузилась. Попробуй обновить страницу.';
  });
  for (const id of fields.keys()) showResult(id);
  updateProgress();
}
function updateProgress() {
  const ids = [...fields.keys()];
  const done = ids.filter(id=>saved[id]?.checked === saved[id]?.value && saved[id]?.value?.trim()).length;
  document.querySelector('#progress').max = ids.length;
  document.querySelector('#progress').value = done;
  document.querySelector('#progress-label').textContent = `Проверено ответов: ${done} из ${ids.length}`;
}
function showResult(id) {
  const options = fields.get(id);
  const state = saved[id];
  const result = document.getElementById(id+'-result');
  result.className = 'feedback';
  result.textContent = '';
  if (!state?.checked || state.checked !== state.value) return;
  if (options.open) {
    result.textContent = options.model ? `${paraphrase} Ориентир: ${options.model}` : 'Предположение сохранено. Вернись к нему после чтения.';
    return;
  }
  const correct = options.accepted.some(answer=>normalize(answer)===normalize(state.value));
  result.classList.add(correct?'good':'bad');
  result.textContent = correct ? `Верно. ${options.explanation ?? ''}` : `Попробуй ещё раз. Ожидаемый ответ: ${options.accepted[0]}. ${options.explanation ?? ''}`;
}
main.addEventListener('input',event=>{
  const id = event.target.id;
  if (!fields.has(id)) return;
  saved[id] = {...saved[id],value:event.target.value};
  persist();
  showResult(id);
  updateProgress();
});
main.addEventListener('click',event=>{
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.word) {
    const status = button.closest('details').querySelector('.voice-status') ?? document.createElement('span');
    status.className = 'voice-status feedback';
    status.setAttribute('role','status');
    button.after(status);
    if (!window.speechSynthesis) { status.textContent = 'Озвучка недоступна в этом браузере.'; return; }
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(button.dataset.word);
    speech.lang = 'en-GB';
    speech.onerror = event => {
      if (!['canceled','interrupted'].includes(event.error)) status.textContent = 'Браузер не смог озвучить слово.';
    };
    status.textContent = '';
    window.speechSynthesis.speak(speech);
  }
  if (!button.dataset.check) return;
  for (const id of button.dataset.check.split(' ')) {
    const value = document.getElementById(id).value;
    if (!value.trim()) {
      document.getElementById(id+'-result').textContent = 'Сначала введи ответ.';
      continue;
    }
    saved[id] = {value,checked:value};
    showResult(id);
  }
  persist();
  updateProgress();
});
try {
  const response = await fetch('./lessons.json');
  if (!response.ok) throw new Error('Lesson data unavailable');
  course = await response.json();
  render();
  window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);});
} catch {
  main.textContent = 'Не удалось загрузить занятия. Обнови страницу или открой сайт через HTTP.';
}
