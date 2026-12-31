(() => {
  const $ = id => document.getElementById(id);
  const form = $('chatForm'), input = $('messageInput'), messages = $('messages');
  const status = $('statusText'), modal = $('settingsModal');
  let recognition = null;
  const saved = (key, fallback) => { try { const v=localStorage.getItem(key); return v===null?fallback:v; } catch { return fallback; } };
  const setSaved = (key,value) => { try { localStorage.setItem(key,value); } catch {} };

  function addMessage(text, who) {
    const item=document.createElement('div'); item.className='message '+(who==='user'?'user-message':'assistant-message');
    if(who!=='user'){const name=document.createElement('b');name.textContent='NEXA';item.appendChild(name);}
    const p=document.createElement('p');p.textContent=text;item.appendChild(p);messages.appendChild(item);messages.scrollTop=messages.scrollHeight;
  }
  function respond(text) {
    const lower=text.toLowerCase();
    let answer='I have received your instruction. This starter version can show the interface and demonstrate controls, but its real AI brain is not connected yet. Once an AI backend is connected, I can understand and respond to your requests.';
    if(/hello|hi\b|hey/.test(lower)) answer='Hello! It is nice to hear from you. What would you like to work on?';
    else if(lower.includes('website')||lower.includes('app')||lower.includes('build')) answer='Let's plan it together. Tell me what you want to build and the features you need. I will wait for your instructions before taking each step.';
    else if(lower.includes('your name')) answer='My name is NEXA. I am your AI companion interface.';
    addMessage(answer,'assistant'); status.textContent='Demo reply — AI service not connected.';
    if($('speechToggle').checked && 'speechSynthesis' in window){window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(answer);u.lang=$('languageSelect').value;window.speechSynthesis.speak(u);}
  }
  form.addEventListener('submit',e=>{e.preventDefault();const value=input.value.trim();if(!value)return;addMessage(value,'user');input.value='';status.textContent='Preparing a reply…';respond(value);});
  $('clearButton').addEventListener('click',()=>{messages.replaceChildren();status.textContent='Conversation cleared.';});
  $('settingsButton').addEventListener('click',()=>{modal.hidden=false;$('closeSettings').focus();});
  $('closeSettings').addEventListener('click',()=>{modal.hidden=true;});
  modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')modal.hidden=true;});
  $('speechToggle').checked=saved('nexa-speech','true')==='true';
  $('darkToggle').checked=saved('nexa-dark','true')==='true';
  $('languageSelect').value=saved('nexa-language','en-US');
  function applyTheme(){document.body.classList.toggle('light',!$('darkToggle').checked);}
  applyTheme();
  $('speechToggle').addEventListener('change',e=>setSaved('nexa-speech',String(e.target.checked)));
  $('darkToggle').addEventListener('change',e=>{setSaved('nexa-dark',String(e.target.checked));applyTheme();});
  $('languageSelect').addEventListener('change',e=>setSaved('nexa-language',e.target.value));
  document.querySelectorAll('[data-prompt]').forEach(button=>button.addEventListener('click',()=>{input.value=button.dataset.prompt;input.focus();}));

  const avatar=$('nexaAvatar');avatar.addEventListener('error',()=>{$('portraitFallback').hidden=false;avatar.hidden=true;status.textContent='Avatar image not found. Check assets/nexa-avatar.png.';});
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SpeechRecognition){recognition=new SpeechRecognition();recognition.continuous=false;recognition.interimResults=false;recognition.lang=$('languageSelect').value;
    $('micButton').addEventListener('click',()=>{try{recognition.lang=$('languageSelect').value;status.textContent='Listening…';recognition.start();}catch{status.textContent='Microphone is already starting. Please wait.';}});
    recognition.onresult=e=>{input.value=e.results[0][0].transcript;form.requestSubmit();};
    recognition.onerror=e=>{status.textContent=e.error==='not-allowed'?'Microphone permission was denied. Allow microphone access in your browser.':'Voice input error: '+e.error;};
    recognition.onend=()=>{if(status.textContent==='Listening…')status.textContent='Ready when you are.';};
  }else{$('micButton').disabled=true;$('micButton').title='Voice recognition is not supported by this browser';$('voiceHint').textContent='This browser does not support speech recognition. Try Chrome and allow microphone access.';}
})();
