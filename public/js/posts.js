// Client-side validation for the post create/edit forms (req 29: validate on the client too).
// The server still validates everything (postController + multer fileFilter) — this is just
// faster feedback so the user doesn't wait for a round-trip to learn the title is missing.
(function () {
  document.querySelectorAll('form[enctype="multipart/form-data"]').forEach((form) => {
    const titleInput = form.querySelector('input[name="title"]');
    const mediaInput = form.querySelector('input[name="media"]');
    if (!titleInput) return;

    form.addEventListener('submit', (e) => {
      if (!titleInput.value.trim()) {
        alert('Title is required.');
        e.preventDefault();
        return;
      }
      if (mediaInput && mediaInput.files[0]) {
        const type = mediaInput.files[0].type;
        if (!type.startsWith('image/') && !type.startsWith('video/')) {
          alert('Only image or video files are allowed.');
          e.preventDefault();
        }
      }
    });
  });
})();
