fields.forEach(function (field) {
  field.addEventListener('blur', function () {
    checkMatch();
    show(field);
    if (field === mail && repeat.value) show(repeat);
  });

  field.addEventListener('input', function () {
    result.textContent = '';
    checkMatch();
    if (field.getAttribute('aria-invalid') === 'true') show(field);
    if (field === mail && repeat.getAttribute('aria-invalid') === 'true') show(repeat);
  });
});
