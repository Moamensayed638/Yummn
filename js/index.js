const containerDiv = document.querySelector(".container");
const contentDiv = document.querySelector(".container .content");
const aside = document.querySelector("aside");
const asideBtn = document.querySelector("aside .control .asideBtn");
const asideLinks = Array.from(document.querySelectorAll("aside ul li"));
const loadingWrapper = document.querySelector(".loadingWrapper");

function showLoading() {
  loadingWrapper.classList.add("active");
}
function hideLoading() {
  loadingWrapper.classList.remove("active");
}

asideBtn.addEventListener("click", (e) => {
  aside.classList.toggle("active");
  const icon = asideBtn.querySelector("i") || e.target;
  if (aside.classList.contains("active")) {
    icon.classList.remove("fa-bars");
    icon.classList.add("fa-xmark");
    asideLinks.forEach((link, idx) => {
      link.style.top = "0";
      link.style.transitionDelay = `${idx * 30}ms`;
    });
  } else {
    icon.classList.remove("fa-xmark");
    icon.classList.add("fa-bars");
    asideLinks.forEach((link) => {
      link.style.top = "300px";
      link.style.transitionDelay = `0ms`;
    });
  }
});

function closeAside() {
  aside.classList.remove("active");
  const icon = asideBtn.querySelector("i");
  if (icon) {
    icon.classList.remove("fa-xmark");
    icon.classList.add("fa-bars");
  }
  asideLinks.forEach((link) => (link.style.top = "300px"));
}

asideLinks.forEach((li) => {
  li.addEventListener("click", () => {
    const text = li.textContent.trim().toLowerCase();
    closeAside();
    if (text === "search") return searchHandle();
    if (text === "categories") return getCategories();
    if (text === "area" || text === "areas") return getAreas();
    if (text === "ingredients") return getIngredients();
    if (text === "contact us" || text === "contact") return dispalyContact();
    if (text.includes("search")) return searchHandle();
    if (text.includes("category")) return getCategories();
    if (text.includes("area")) return getAreas();
    if (text.includes("ingredient")) return getIngredients();
    if (text.includes("contact")) return dispalyContact();
  });
});

function searchHandle() {
  contentDiv.innerHTML = `
    <div class="form">
      <div class="inp">
          <input type="text" placeholder="Search By Name" class="searchNameInp" />
          <span class="">no meals for this name</span>
      </div>
      <div class="inp">
          <input type="text" placeholder="Search By First Letter" class="searchLetterInp" maxlength="1" />
          <span class="">no meals for this letter</span>
      </div>
    </div>
  `;
  if (!containerDiv.contains(contentDiv)) containerDiv.appendChild(contentDiv);

  const nameSearchInp = document.querySelector(".form .searchNameInp");
  const letterSearchInp = document.querySelector(".form .searchLetterInp");

  function debounce(fn, delay = 400) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  const handleNameSearch = debounce(() => {
    const q = nameSearchInp.value.trim();
    if (q.length === 0) {
      contentDiv.innerHTML = "";
      return;
    }
    getMealsBySearch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`,
      "name",
      q
    );
  }, 350);

  const handleLetterSearch = debounce(() => {
    const q = letterSearchInp.value.trim();
    if (!/^[a-zA-Z]$/.test(q)) {
      letterSearchInp.nextElementSibling.classList.add("active");
      letterSearchInp.nextElementSibling.innerText = `no meals for ${q || " "}`;
      return;
    }
    getMealsBySearch(
      `https://www.themealdb.com/api/json/v1/1/search.php?f=${encodeURIComponent(q)}`,
      "letter",
      q
    );
  }, 350);

  nameSearchInp.addEventListener("input", () => {
    nameSearchInp.nextElementSibling.classList.remove("active");
    handleNameSearch();
  });

  letterSearchInp.addEventListener("input", () => {
    letterSearchInp.nextElementSibling.classList.remove("active");
    handleLetterSearch();
  });
}

async function getDefaultMeals() {
  showLoading();
  try {
    const api = await fetch("https://www.themealdb.com/api/json/v1/1/filter.php?c=Seafood");
    const res = await api.json();
    let meals = Array.isArray(res.meals) ? res.meals : [];
    meals = meals.length > 20 ? meals.slice(0, 20) : meals;
    displayDefaultMeals(meals);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load default meals.</p>`;
    hideLoading();
  }
}

getDefaultMeals();

async function getMealsBySearch(url, inp, searchValue) {
  const nameSearchInp = document.querySelector(".form .searchNameInp");
  const letterSearchInp = document.querySelector(".form .searchLetterInp");
  showLoading();
  try {
    const api = await fetch(url);
    const res = await api.json();
    if (!res.meals) throw new Error("no results");
    displayDefaultMeals(res.meals);
    if (nameSearchInp) nameSearchInp.nextElementSibling.classList.remove("active");
    if (letterSearchInp) letterSearchInp.nextElementSibling.classList.remove("active");
  } catch (error) {
    hideLoading();
    if (inp === "name" && nameSearchInp) {
      nameSearchInp.nextElementSibling.classList.add("active");
      nameSearchInp.nextElementSibling.innerText = `no meals for ${searchValue}`;
    } else if (inp === "letter" && letterSearchInp) {
      letterSearchInp.nextElementSibling.classList.add("active");
      letterSearchInp.nextElementSibling.innerText = `no meals for ${searchValue}`;
    }
  }
}

async function getCategories() {
  showLoading();
  try {
    const api = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
    const res = await api.json();
    displayCategories(Array.isArray(res.categories) ? res.categories : []);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load categories.</p>`;
    hideLoading();
  }
}

async function getAreas() {
  showLoading();
  try {
    const api = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?a=list");
    const res = await api.json();
    displayAreas(Array.isArray(res.meals) ? res.meals : []);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load areas.</p>`;
    hideLoading();
  }
}

async function getIngredients() {
  showLoading();
  try {
    const api = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?i=list");
    const res = await api.json();
    const ingreds = Array.isArray(res.meals) ? res.meals.slice(0, 20) : [];
    displayIngredients(ingreds);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load ingredients.</p>`;
    hideLoading();
  }
}

async function getSingleMeal(id) {
  if (!id) return;
  showLoading();
  try {
    const api = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`);
    const res = await api.json();
    if (!res.meals || !res.meals[0]) throw new Error("meal not found");
    displaySingleMeal(res.meals[0]);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load meal details.</p>`;
    hideLoading();
  }
}

async function getMealsCategory(cat) {
  showLoading();
  try {
    const api = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(cat)}`);
    const res = await api.json();
    displayDefaultMeals(Array.isArray(res.meals) ? res.meals.slice(0, 20) : []);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load category meals.</p>`;
    hideLoading();
  }
}

async function getMealsArea(area) {
  showLoading();
  try {
    const api = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`);
    const res = await api.json();
    displayDefaultMeals(Array.isArray(res.meals) ? res.meals.slice(0, 20) : []);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load area meals.</p>`;
    hideLoading();
  }
}

async function getMealsIngredients(ing) {
  showLoading();
  try {
    const api = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ing)}`);
    const res = await api.json();
    const meals = Array.isArray(res.meals) ? res.meals : [];
    displayDefaultMeals(meals);
  } catch (err) {
    contentDiv.innerHTML = `<p class="err">Failed to load ingredient meals.</p>`;
    hideLoading();
  }
}

function displayDefaultMeals(meals) {
  hideLoading();
  if (!Array.isArray(meals) || meals.length === 0) {
    contentDiv.innerHTML = `<p class="no-results">No meals found.</p>`;
    return;
  }

  let box = "";
  meals.forEach((meal) => {
    const id = meal.idMeal || meal.id || "";
    const thumb = meal.strMealThumb || "";
    const title = meal.strMeal || meal.title || "No Title";

    box += `
      <div class="box noSelect" data-id="${id}">
        <img src="${thumb}" alt="${escapeHtml(title)}" />
        <div class="overlay">
          <h2 class="title">${escapeHtml(title)}</h2>
        </div>
      </div>
    `;
  });

  contentDiv.innerHTML = box;

  document.querySelectorAll(".box").forEach((boxEl) => {
    boxEl.addEventListener("click", () => {
      const id = boxEl.dataset.id;
      getSingleMeal(id);
    });
  });
}

function escapeHtml(str) {
  if (!str) return "";
  return str.replace(/[&<>"'`=\/]/g, function (s) {
    return ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '`': '&#x60;', '=': '&#x3D;'
    })[s];
  });
}

function displaySingleMeal(meal) {
  hideLoading();
  if (!containerDiv.contains(contentDiv)) containerDiv.appendChild(contentDiv);

  const tags = meal.strTags ? meal.strTags.split(",").map(t => t.trim()).filter(Boolean) : [];

  const recipe = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const meas = meal[`strMeasure${i}`];
    if (ing && ing.trim() !== "") {
      const line = `${meas ? meas.trim() : ""} ${ing.trim()}`.trim();
      recipe.push(escapeHtml(line));
    }
  }

  contentDiv.innerHTML = `
    <div class="single">
      <div class="left">
        <img src="${meal.strMealThumb || ""}" alt="${escapeHtml(meal.strMeal || '')}" />
        <h1 class="title">${escapeHtml(meal.strMeal || '')}</h1>
      </div>
      <div class="right">
        <h2>Instructions</h2>
        <p>${escapeHtml(meal.strInstructions || '')}</p>
        <h3>Area: <span>${escapeHtml(meal.strArea || 'Unknown')}</span></h3>
        <h3>Category: <span>${escapeHtml(meal.strCategory || 'Unknown')}</span></h3>
        <div class="recipes">
          <h3>Recipes:</h3>
          <ul>
            ${recipe.length ? recipe.map(r => `<li>${r}</li>`).join("") : "<li>No recipe :(</li>"}
          </ul>
        </div>
        <div class="tags">
          <h3>Tags:</h3>
          <ul>
            ${tags.length ? tags.map(t => `<li>${escapeHtml(t)}</li>`).join("") : "<li>No tags :(</li>"}
          </ul>
        </div>
        <div class="media">
          ${meal.strSource ? `<a href="${escapeAttr(meal.strSource)}" class="src" target="_blank" rel="noopener">Source</a>` : ""}
          ${meal.strYoutube ? `<a href="${escapeAttr(meal.strYoutube)}" class="yt" target="_blank" rel="noopener">Youtube</a>` : ""}
        </div>
      </div>
    </div>
  `;
}

function escapeAttr(url) {
  if (!url) return "";
  return url.replace(/"/g, '%22');
}

function dispalyContact() {
  hideLoading();
  if (!containerDiv.contains(contentDiv)) containerDiv.appendChild(contentDiv);

  contentDiv.innerHTML = `
    <div class="contact">
      <div class="form">
        <div class="inp">
          <input type="text" placeholder="Enter Your Name" data-input="name"/>
          <span>Name input not allowed to be empty</span>
        </div>
        <div class="inp">
          <input type="email" placeholder="Enter Your Email" data-input="email" />
          <span>Email not valid *example@yyy.zzz</span>
        </div>
        <div class="inp">
          <input type="text" placeholder="Enter Your Phone" data-input="phone"/>
          <span>Enter valid Phone Number</span>
        </div>
        <div class="inp">
          <input type="number" placeholder="Enter Your Age" data-input="age"/>
          <span>Minimum Age 16</span>
        </div>
        <div class="inp">
          <input type="password" placeholder="Enter Your Password" data-input="pass"/>
          <span>Enter valid password *Minimum eight characters, at least one letter and one number*</span>
        </div>
        <div class="inp">
          <input type="password" placeholder="Repassword" data-input="repass"/>
          <span>Two passwords don't match</span>
        </div>
        <button type="button">Submit</button>
      </div>
    </div>
  `;

  const inps = Array.from(document.querySelectorAll(".contact .form .inp input"));
  const btn = document.querySelector(".contact .form button");

  const totalRegex = {
    name: false,
    email: false,
    phone: false,
    age: false,
    pass: false,
    repass: false,
  };

  function showError(input, res, message = null) {
    const span = input.nextElementSibling;
    if (!span) return;
    if (res) {
      span.classList.remove("active");
    } else {
      span.classList.add("active");
      if (message) span.innerText = message;
    }
  }

  inps.forEach((inp) => {
    inp.addEventListener("input", () => {
      const v = inp.value.trim();

      if (inp.dataset.input === "name") {
        const regex = /^[a-zA-Z ]+$/;
        const result = regex.test(v);
        totalRegex.name = result;
        showError(inp, result);
      } else if (inp.dataset.input === "email") {
        const regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/;
        const result = regex.test(v);
        totalRegex.email = result;
        showError(inp, result);
      } else if (inp.dataset.input === "phone") {
        const regex = /^\d{10,11}$/;
        const result = regex.test(v);
        totalRegex.phone = result;
        showError(inp, result);
      } else if (inp.dataset.input === "age") {
        const n = Number(v);
        const result = !Number.isNaN(n) && n >= 16;
        totalRegex.age = result;
        showError(inp, result);
      } else if (inp.dataset.input === "pass") {
        const regex = /^(?=.*[0-9])(?=.*[a-zA-Z])[a-zA-Z0-9]{8,}$/;
        const result = regex.test(v);
        totalRegex.pass = result;
        showError(inp, result);
        const rep = inps.find(i => i.dataset.input === "repass");
        if (rep) {
          const resRe = rep.value === inp.value && totalRegex.pass;
          totalRegex.repass = resRe;
          showError(rep, resRe);
        }
      } else if (inp.dataset.input === "repass") {
        const passInput = inps.find((i) => i.dataset.input === "pass");
        const result = passInput && passInput.value === inp.value && totalRegex.pass;
        totalRegex.repass = result;
        showError(inp, result);
      }

      if (Object.values(totalRegex).every(Boolean)) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  });

  btn.addEventListener("click", () => {
    if (!btn.classList.contains("active")) return;
    alert("Form is valid — you can submit it (demo).");
  });
}

function displayIngredients(ingreds) {
  hideLoading();
  if (!containerDiv.contains(contentDiv)) containerDiv.appendChild(contentDiv);

  if (!Array.isArray(ingreds) || ingreds.length === 0) {
    contentDiv.innerHTML = `<p class="no-results">No ingredients found.</p>`;
    return;
  }

  let box = "";
  ingreds.forEach((ingred) => {
    const desc = ingred.strDescription
      ? ingred.strDescription.length >= 100
        ? escapeHtml(ingred.strDescription.slice(0, 100)) + "..."
        : escapeHtml(ingred.strDescription)
      : "No description";

    const id = ingred.idIngredient || "";
    const ingredNameRaw = ingred.strIngredient || "";
    const ingredName = ingredNameRaw.replace(/\s+/g, "_");

    box += `
      <div class="box ingredient noSelect" data-id="${id}" data-name="${escapeHtml(ingredNameRaw)}">
        <i class="fa-solid fa-drumstick-bite fa-4x"></i>
        <h3 class="title">${escapeHtml(ingred.strIngredient || '')}</h3>
        <p>${desc}</p>
      </div>
    `;
  });

  contentDiv.innerHTML = box;

  document.querySelectorAll(".box.ingredient").forEach((boxEl) => {
    boxEl.addEventListener("click", () => {
      const ingName = boxEl.dataset.name ? boxEl.dataset.name.replace(/\s+/g, "_") : "";
      if (ingName) getMealsIngredients(ingName);
    });
  });
}

function displayAreas(areas) {
  hideLoading();
  if (!containerDiv.contains(contentDiv)) containerDiv.appendChild(contentDiv);

  if (!Array.isArray(areas) || areas.length === 0) {
    contentDiv.innerHTML = `<p class="no-results">No areas found.</p>`;
    return;
  }

  let box = "";
  areas.forEach((area) => {
    const areaName = area.strArea || "";
    box += `
      <div class="box area noSelect" data-area="${escapeHtml(areaName)}">
        <i class="fa-solid fa-house-laptop fa-4x"></i>
        <h3 class="title">${escapeHtml(areaName)}</h3>
      </div>
    `;
  });

  contentDiv.innerHTML = box;

  document.querySelectorAll(".box.area").forEach((el) => {
    el.addEventListener("click", () => {
      const area = el.dataset.area;
      if (area) getMealsArea(area);
    });
  });
}

function displayCategories(cats) {
  hideLoading();
  if (!containerDiv.contains(contentDiv)) containerDiv.appendChild(contentDiv);

  if (!Array.isArray(cats) || cats.length === 0) {
    contentDiv.innerHTML = `<p class="no-results">No categories found.</p>`;
    return;
  }

  let box = "";
  cats.forEach((cat) => {
    const desc = cat.strCategoryDescription
      ? (cat.strCategoryDescription.length >= 135 ? escapeHtml(cat.strCategoryDescription.slice(0, 135)) + "..." : escapeHtml(cat.strCategoryDescription))
      : "No description";

    box += `
      <div class="box noSelect" data-cat="${escapeHtml(cat.strCategory)}">
        <img src="${cat.strCategoryThumb || ''}" alt="${escapeHtml(cat.strCategory)}" />
        <div class="overlay category">
          <h2 class="title">${escapeHtml(cat.strCategory || '')}</h2>
          <p>${desc}</p>
        </div>
      </div>
    `;
  });

  contentDiv.innerHTML = box;

  document.querySelectorAll(".box").forEach((boxEl) => {
    const cat = boxEl.dataset.cat;
    if (cat) {
      boxEl.addEventListener("click", () => getMealsCategory(cat));
    }
  });
}
