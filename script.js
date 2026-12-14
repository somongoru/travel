const openBtn = document.getElementById("post-open");
const postBox = document.getElementById("post");
const closeBtn = document.getElementById("close");
const cardList = document.getElementById("card-list");
const imageInput = document.getElementById("card-image");
const imagePreview = document.getElementById("image-preview");
const previewImage = document.getElementById("preview-image");
const imageRemoveBtn = document.getElementById("image-remove");
let previewUrl;

function addCardToPickup(card) {
  cardList.append(card);
}

function resetPost() {
  postBox.reset();
  imagePreview.hidden = true;
  previewImage.removeAttribute("src");
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
}

if (openBtn && postBox) {
  openBtn.addEventListener("click", () => {
    postBox.hidden = !postBox.hidden;
  });
}

closeBtn?.addEventListener("click", () => {
  resetPost();
  postBox.hidden = true;
});

imageInput?.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;

  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  imagePreview.hidden = false;
});

imageRemoveBtn?.addEventListener("click", () => {
  imageInput.value = "";
  imagePreview.hidden = true;
  previewImage.removeAttribute("src");
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
});

postBox?.addEventListener("submit", (event) => {
  event.preventDefault();

  const card = document.createElement("article");
  card.className = "card";

  const title = document.createElement("h3");
  title.textContent = document.getElementById("card-title").value;

  const category = document.createElement("p");
  category.textContent = `カテゴリ：${document.getElementById("card-category").value || "未設定"}`;

  const text = document.createElement("p");
  text.textContent = document.getElementById("card-text").value;

  const imageFile = document.getElementById("card-image").files[0];
  const image = document.createElement("img");
  image.src = URL.createObjectURL(imageFile);
  image.alt = title.textContent;

  card.append(image, title, category, text);
  addCardToPickup(card);
  resetPost();
  postBox.hidden = true;
});
const modal = document.getElementById("filterModal");

document.getElementById("openFilter").addEventListener("click", () => {
  modal.showModal();
});

document.getElementById("closeFilter").addEventListener("click", () => {
  modal.close();
});