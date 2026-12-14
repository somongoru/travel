const openBtn = document.getElementById("post-open");
const postBox = document.getElementById("post");
const closeBtn = document.getElementById("close");
const cardList = document.getElementById("card-list");
const imageInput = document.getElementById("card-image");
const imagePreview = document.getElementById("image-preview");
const previewImage = document.getElementById("preview-image");
const imageRemoveBtn = document.getElementById("image-remove");
const submitBtn = document.getElementById("post-submit");
let previewUrl;

// supabase.js で作った sb と authCard をそのまま使う

function resetPost() {
  postBox.reset();
  imagePreview.hidden = true;
  previewImage.removeAttribute("src");
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = undefined;
}

function createUploadId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

// 画像を最大800pxの幅・JPEG 80% に縮める
function resizeImage(file, maxWidth = 800) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("画像の変換に失敗しました"))),
        "image/jpeg",
        0.8
      );
    };
    img.onerror = () => reject(new Error("画像を読めませんでした"));
    img.src = URL.createObjectURL(file);
  });
}

// 投稿一覧を DB から読み直して表示する
async function loadSpots() {
  const { data: sessionData } = await sb.auth.getSession();
  const myId = sessionData.session?.user.id;

  const { data, error } = await sb
    .from("spots")
    .select("id, user_id, title, category, body, photo_path, created_at")
    .order("created_at", { ascending: false });

  cardList.replaceChildren();
  if (error) {
    console.error("spotsの読み込みに失敗しました", {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    return;
  }

  const spotIds = data.map((spot) => spot.id);
  const [likesResult, wantsResult] = myId && spotIds.length
    ? await Promise.all([
        sb.from("likes").select("spot_id").eq("user_id", myId).in("spot_id", spotIds),
        sb.from("wants").select("spot_id").eq("user_id", myId).in("spot_id", spotIds),
      ])
    : [{ data: [], error: null }, { data: [], error: null }];

  if (likesResult.error || wantsResult.error) {
    console.error("いいね・行きたい状態の読み込みに失敗しました", likesResult.error || wantsResult.error);
  }

  const likedSpotIds = new Set((likesResult.data || []).map((row) => row.spot_id));
  const wantedSpotIds = new Set((wantsResult.data || []).map((row) => row.spot_id));
  for (const spot of data) {
    cardList.append(makeCard(spot, myId, likedSpotIds, wantedSpotIds));
  }
}

function makeCard(spot, myId, likedSpotIds, wantedSpotIds) {
  const card = document.createElement("article");
  card.className = "card";

  const img = document.createElement("img");
  img.src = sb.storage.from("spot-photos").getPublicUrl(spot.photo_path).data.publicUrl;
  img.alt = spot.title;

  const title = document.createElement("h3");
  title.textContent = spot.title;

  const category = document.createElement("p");
  category.textContent = `カテゴリ：${spot.category || "未設定"}`;

  const text = document.createElement("p");
  text.textContent = spot.body;

  card.append(img, title, category, text);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const likeBtn = createReactionButton(
    "いいね",
    likedSpotIds.has(spot.id),
    () => toggleReaction("likes", spot.id)
  );
  const wantBtn = createReactionButton(
    "行きたい",
    wantedSpotIds.has(spot.id),
    () => toggleReaction("wants", spot.id),
    "reaction-button2"
  );
  actions.append(likeBtn, wantBtn);

  // 自分の投稿だけ削除ボタンを出す
  if (spot.user_id === myId) {
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "削除";
    deleteBtn.addEventListener("click", () => deleteSpot(spot));
    actions.append(deleteBtn);
  }

  card.append(actions);
  return card;
}

function createReactionButton(label, active, onClick, buttonClass = "reaction-button") {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.className = active ? `${buttonClass} active` : buttonClass;
  button.setAttribute("aria-pressed", String(active));
  button.addEventListener("click", onClick);
  return button;
}

async function toggleReaction(tableName, spotId) {
  const { data } = await sb.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) {
    authCard.hidden = false;
    return;
  }

  const { data: existing, error: findError } = await sb
    .from(tableName)
    .select("spot_id")
    .eq("spot_id", spotId)
    .eq("user_id", userId)
    .maybeSingle();
  if (findError) {
    alert(`${tableName}の状態確認に失敗しました: ${findError.message}`);
    return;
  }

  const result = existing
    ? await sb.from(tableName).delete().eq("spot_id", spotId).eq("user_id", userId)
    : await sb.from(tableName).insert({ spot_id: spotId, user_id: userId });
  if (result.error) {
    alert(`${tableName}の更新に失敗しました: ${result.error.message}`);
    return;
  }
  await loadSpots();
}

async function deleteSpot(spot) {
  if (!confirm("この投稿を削除しますか？")) return;

  const { error } = await sb.from("spots").delete().eq("id", spot.id);
  if (error) {
    alert("削除に失敗しました: " + error.message);
    return;
  }
  await sb.storage.from("spot-photos").remove([spot.photo_path]);
  await loadSpots();
}

// ＋ボタン: 未ログインならログイン画面を出す
openBtn?.addEventListener("click", async () => {
  const { data } = await sb.auth.getSession();
  if (!data.session) {
    authCard.hidden = false;
    return;
  }
  postBox.hidden = !postBox.hidden;
});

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

// 投稿: 写真を Storage に上げ、spots に1行追加する
postBox?.addEventListener("submit", async (event) => {
  event.preventDefault();
  submitBtn.disabled = true;

  try {
    const { data } = await sb.auth.getSession();
    if (!data.session) {
      authCard.hidden = false;
      return;
    }

    const title = document.getElementById("card-title").value.trim();
    const category = document.getElementById("card-category").value.trim();
    const body = document.getElementById("card-text").value.trim();

    const blob = await resizeImage(imageInput.files[0]);
    const path = `${data.session.user.id}/${createUploadId()}.jpg`;

    const { error: uploadError } = await sb.storage
      .from("spot-photos")
      .upload(path, blob, { contentType: "image/jpeg" });
    if (uploadError) throw uploadError;

    // user_id は DB 側で自動的に今のユーザーになる
    const { error } = await sb
      .from("spots")
      .insert({ title, category, body, photo_path: path });
    if (error) {
      await sb.storage.from("spot-photos").remove([path]);
      throw error;
    }

    resetPost();
    postBox.hidden = true;
    await loadSpots();
  } catch (err) {
    alert("投稿に失敗しました: " + err.message);
  } finally {
    submitBtn.disabled = false;
  }
});

// ログイン・ログアウトのたびに一覧を読み直す（削除ボタンの表示も更新される）
sb.auth.onAuthStateChange(() => {
  setTimeout(loadSpots, 0);
});
const modal = document.getElementById("filterModal");

document.getElementById("openFilter").addEventListener("click", () => {
  modal.showModal();
});

document.getElementById("closeFilter").addEventListener("click", () => {
  modal.close();
});