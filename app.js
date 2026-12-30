(() => {
  const $ = (id) => document.getElementById(id);
  const form = $('chatForm');
  const input = $('messageInput');
  const messages = $('messages');
  const status = $('listenStatus');
  const micButton = $('micButton');
  const voiceReplies = $('voiceReplies');
  let recognition = null;

  function addMessage(who, text) {
    const item = document.createElement('div');
    item.className = `message ${who === 'NEXA' ? 'nexa-message' : 'user-message'}`;
    const label = document.createElement('span');
    label.className = 'speaker';
    label.textContent = who;
    const body = document.createElement('p');
    body.textContent = text;
    item.append(label, body);
    messages.appendChild(item);
    messages.scrollTop = messages.scrollHeight;
  }

  function speak(text) {
    if (!voiceReplies.checked || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.pitch = 1.04;
    window.speechSynthesis.speak(utterance);
  }

  // This starter works as an interface demo. Connect a secure AI backend here
  // before expecting open-ended AI answers. Never put a private API key in this file.
  function makeStarterReply(message) {
    const text = message.toLowerCase();
    if (text.includes('website')) return 'I can help you build a website. First, tell me its purpose and the pages you want. I will wait for your instructions before making changes.';
    if (text.includes('application') || text.includes('app')) return 'Let's plan your application. What should it do, and who will use it? I will take each step only when you instruct me.';
    if (text.includes('game')) return 'Great! What kind of game are we making: adventure, action, racing, simulation or something new?';
    if (text.includes('design') || text.includes('graphic')) return 'I can help plan a graphic design. Tell me what you need, the words it should contain and the style you want.';
    if (text.includes('hello') || text.includes('hi ' ) || text === 'hi') return 'Hello! I'm here. What would you like us to work on today?';
    return 'I hear you. This starter version can demonstrate the interface and voice features, but its real AI brain is not connected yet. Tell me what you want to build, and we can prepare the next step.';
  }

  function sendMessage(message) {
    const clean = message.trim();
    if (!clean) return;
    addMessage('YOU', clean);
    input.value = '';
    status.textContent = 'Thinking about your instruction…';
    const reply = makeStarterReply(clean);
    window.setTimeout(() => {
      addMessage('NEXA', reply);
      status.textContent = "I'm here. What shall we work on?";
      speak(reply);
    }, 350);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });

  document.querySelectorAll('.action-card').forEach((button) => {
    button.addEventListener('click', () => {
      input.value = button.dataset.prompt || '';
      input.focus();
    });
  });

  $('clearButton').addEventListener('click', () => {
    messages.replaceChildren();
    addMessage('NEXA', 'Conversation cleared. What would you like to do next?');
  });

  const dialog = $('settingsDialog');
  $('settingsButton').addEventListener('click', () => dialog.showModal());
  $('closeSettings').addEventListener('click', () => dialog.close());

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-KE';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { status.textContent = 'Listening…'; micButton.textContent = '⏹'; };
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      input.value = transcript;
      sendMessage(transcript);
    };
    recognition.onerror = () => { status.textContent = 'I could not hear that. Please try again or type.'; };
    recognition.onend = () => { micButton.textContent = '🎙'; if (status.textContent === 'Listening…') status.textContent = "I'm here. What shall we work on?"; };
    micButton.addEventListener('click', () => {
      try { recognition.start(); } catch (_) { status.textContent = 'Voice input is already starting.'; }
    });
  } else {
    micButton.disabled = true;
    micButton.title = 'Voice recognition is not supported by this browser. Try a supported browser.';
    micButton.addEventListener('click', () => { status.textContent = 'Voice recognition is not supported in this browser. You can type instead.'; });
  }
})();
