const STORAGE_KEY = "nezno_cleaning_requests";
const form = document.getElementById("requestForm");
if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const requests = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    requests.unshift({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      ...data,
      createdAt: new Date().toISOString(),
      status: "Новая"
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    form.reset();
    document.getElementById("formMessage").textContent = "Спасибо! Заявка сохранена. Мы скоро свяжемся с вами.";
  });
}
const menuBtn = document.querySelector(".menu-btn");
if (menuBtn) menuBtn.addEventListener("click", () => {
  const nav = document.querySelector(".topbar nav");
  const phone = document.querySelector(".phone");
  const visible = nav.style.display === "flex";
  nav.style.display = visible ? "none" : "flex";
  nav.style.position = "absolute"; nav.style.top = "68px"; nav.style.left = "0"; nav.style.right = "0";
  nav.style.padding = "20px"; nav.style.background = "white"; nav.style.flexDirection = "column";
  if (phone) phone.style.display = visible ? "none" : "block";
});
