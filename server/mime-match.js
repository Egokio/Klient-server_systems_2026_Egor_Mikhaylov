// Õppevariant ühe meediatüübi kontrollimiseks.
function matches(wanted, offered) {
  const type = offered.toLowerCase().split(';')[0].trim();
  return wanted === '*/*' || wanted === type || wanted === type.split('/')[0] + '/*';
}
module.exports = { matches };
