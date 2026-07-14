// HTML5 Canvas avatar editor (req 31). Loads an image onto a <canvas>, lets the user
// zoom and toggle grayscale, and exports the result to a hidden field on submit.
(function () {
  const canvas = document.getElementById('avatarCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width; // square, 220x220
  const fileInput = document.getElementById('avatarFile');
  const zoom = document.getElementById('avatarZoom');
  const gray = document.getElementById('avatarGray');
  const clearBtn = document.getElementById('avatarClear');
  const hidden = document.getElementById('avatarUrl');
  const form = document.getElementById('profileForm');

  let img = null;

  function draw() {
    ctx.clearRect(0, 0, size, size);
    if (!img) return;
    ctx.filter = gray.checked ? 'grayscale(1)' : 'none';
    // cover-fit the image into the square, scaled by the zoom factor
    const scale = Math.max(size / img.width, size / img.height) * parseFloat(zoom.value);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
    ctx.filter = 'none';
  }

  function loadFromSrc(src) {
    const i = new Image();
    i.onload = () => { img = i; draw(); };
    i.src = src;
  }

  // Pre-load the user's current avatar (if any) so editing keeps it visible.
  if (canvas.dataset.current) loadFromSrc(canvas.dataset.current);

  fileInput.addEventListener('change', () => {
    const f = fileInput.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => loadFromSrc(reader.result);
    reader.readAsDataURL(f);
  });

  zoom.addEventListener('input', draw);
  gray.addEventListener('change', draw);

  clearBtn.addEventListener('click', () => {
    img = null;
    ctx.clearRect(0, 0, size, size);
    hidden.value = '';
    fileInput.value = '';
  });

  // Export the canvas as a compact JPEG data URL when the profile is saved.
  form.addEventListener('submit', () => {
    if (img) hidden.value = canvas.toDataURL('image/jpeg', 0.85);
  });
})();
