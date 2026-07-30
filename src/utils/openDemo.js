export function openLiveDemo(e) {
  if (e && e.preventDefault) e.preventDefault();

  const shopUrl = "https://trustie-reviews-2.myshopify.com/password";
  const devPassword = "trustie";

  const form = document.createElement("form");
  form.method = "POST";
  form.action = shopUrl;
  form.target = "_blank";

  const passwordInput = document.createElement("input");
  passwordInput.type = "hidden";
  passwordInput.name = "password";
  passwordInput.value = devPassword;

  form.appendChild(passwordInput);
  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}
