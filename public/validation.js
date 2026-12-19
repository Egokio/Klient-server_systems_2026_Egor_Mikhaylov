// Õppeversioon. Algseid faile ei olnud arhiivis.
const form = document.querySelector('#purchase');
const fields = form.querySelectorAll('input, select, textarea');
const mail = document.querySelector('#mail');
const repeat = document.querySelector('#email2');
const result = document.querySelector('#result');

function checkMatch() {
  repeat.setCustomValidity('');
  if (mail.validity.valid && repeat.validity.valid && mail.value !== repeat.value) {
    repeat.setCustomValidity('E-posti aadressid ei ole samad.');
  }
}

function message(field) {
  const v = field.validity;
  if (v.valueMissing) return 'See väli on kohustuslik.';
  if (v.typeMismatch) return 'Kontrolli e-posti kuju.';
  if (v.patternMismatch) return 'Sisesta 7–12 numbrit.';
  if (v.tooShort) return 'Vähemalt ' + field.minLength + ' tähemärki.';
  if (v.tooLong) return 'Kuni ' + field.maxLength + ' tähemärki.';
  if (v.rangeUnderflow) return 'Väikseim väärtus on ' + field.min + '.';
  if (v.rangeOverflow) return 'Suurim väärtus on ' + field.max + '.';
  if (v.stepMismatch) return 'Sisesta täisarv.';
  return field.validationMessage;
}

function show(field) {
  document.getElementById(field.id + '-error').textContent = message(field);
  field.setAttribute('aria-invalid', String(!field.validity.valid));
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  checkMatch();
  fields.forEach(show);
  const firstError = form.querySelector(':is(input, select, textarea):invalid');
  if (firstError) {
    firstError.focus();
  } else {
    result.textContent = 'Andmed sobivad. Ostu ei tehtud.';
  }
});
