const input   = document.getElementById('search-input');
const btnSend = document.getElementById('btn-send');
const btnMic  = document.getElementById('btn-mic');
const vbar    = document.getElementById('voice-bar');
const vtxt    = document.getElementById('voice-txt');

let recog = null, recoding = false;

// Auto resize
input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 150) + 'px';
});

// Enter to send
input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    send();
  }
});

function useChip(el) {
  input.value = el.textContent;
  input.dispatchEvent(new Event('input'));
  input.focus();
}

function send() {
  const msg = input.value.trim();
  if (!msg) return;
  sessionStorage.setItem('first_msg', msg);
  window.location.href = '/chat-page?q=' + encodeURIComponent(msg);
}

function toggleMic() {
  if (recoding) { stopMic(); return; }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert('Chrome use karo voice ke liye!'); return; }

  recog = new SR();
  recog.lang = 'hi-IN';
  recog.interimResults = true;
  recog.continuous = false;

  recog.onstart = () => {
    recoding = true;
    btnMic.classList.add('recording');
    btnMic.textContent = '⏹';
    vbar.classList.add('on');
    vtxt.textContent = 'Sun raha hoon... bolo';
  };

  recog.onresult = e => {
    let f = '', t = '';
    for (const r of e.results) {
      if (r.isFinal) f += r[0].transcript;
      else t += r[0].transcript;
    }
    vtxt.textContent = f || t || 'Sun raha hoon...';
    if (f) input.value = f;
  };

  recog.onend = () => {
    recoding = false;
    btnMic.classList.remove('recording');
    btnMic.textContent = '🎤';
    vbar.classList.remove('on');
    if (input.value.trim()) send();
  };

  recog.onerror = () => stopMic();
  recog.start();
}

function stopMic() {
  if (recog) recog.stop();
  recoding = false;
  btnMic.classList.remove('recording');
  btnMic.textContent = '🎤';
  vbar.classList.remove('on');
}
