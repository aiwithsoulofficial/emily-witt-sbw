/* Handles the waitlist, mentorship and brand partnership forms.
   Each <form data-sbw-form="Email subject"> is sent to Emily's inbox through FormSubmit,
   the same service the quizzes and the speaking enquiry form already use. */
(function () {
  var ENDPOINT = 'https://formsubmit.co/ajax/78889e3285b732ad0e8de127401777dc';
  document.querySelectorAll('form[data-sbw-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('[role="status"]');
      var btn = form.querySelector('button[type="submit"]');
      var label = btn.textContent;
      var data = { _subject: form.dataset.sbwForm };
      var missing = null;
      form.querySelectorAll('input[name], select[name], textarea[name]').forEach(function (el) {
        var value = el.type === 'checkbox' ? (el.checked ? 'yes' : '') : el.value.trim();
        data[el.name] = value;
        var bad = (el.required && !value) || (el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value));
        el.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !missing) missing = el;
      });
      if (missing) {
        status.textContent = missing.type === 'email' ? 'Please add a valid email address.'
          : missing.type === 'checkbox' ? 'Please tick the box so I can email you.'
          : 'Please fill in the required fields.';
        missing.focus();
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Sending...';
      status.textContent = '';
      var slow = setTimeout(function () {
        status.textContent = 'Still sending. This can take a minute, so please keep this page open.';
      }, 5000);
      /* keepalive lets the message finish sending if the visitor leaves the page */
      fetch(ENDPOINT, {
        method: 'POST',
        keepalive: true,
        headers: { 'Accept': 'application/json' },
        body: new URLSearchParams(data)
      }).then(function (r) {
        if (!r.ok) throw new Error('send failed');
        return r.json();
      }).then(function (r) {
        if (String(r.success) !== 'true') throw new Error('send failed');
        clearTimeout(slow);
        status.textContent = form.dataset.thanks;
        btn.textContent = 'Sent';
        form.reset();
        if (window.fbq) fbq('track', 'Lead', { content_name: form.dataset.sbwForm });
        if (window.gtag) gtag('event', 'generate_lead', { form_name: form.dataset.sbwForm });
      }).catch(function () {
        clearTimeout(slow);
        status.textContent = 'Something went wrong sending that. Please email space.between.wellness@gmail.com instead.';
        btn.disabled = false;
        btn.textContent = label;
      });
    });
  });
})();
