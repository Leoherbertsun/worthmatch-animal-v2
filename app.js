const state = {
  catalog: null,
  questionBank: null,
  scoringConfig: null,
  subtypeBank: null,
  questions: [],
  index: 0,
  answers: {},
  revisited: new Set(),
  selectedSubtypeFamilyId: null,
  subtypeIndex: 0,
  subtypeAnswers: {},
  subtypeRevisited: new Set(),
};

const STORAGE_KEY = "worthmatch-abti-v2-mainclass-answers";
const RESULT_KEY = "worthmatch-abti-v2-mainclass-last-result";
const CACHE_BUST = "20260504i";

const $ = (id) => document.getElementById(id);

document.addEventListener("DOMContentLoaded", init);

async function init() {
  try {
    const [catalog, questionBank, scoringConfig, subtypeBank] = await Promise.all([
      fetchJson("./data/animal_catalog_v2.json"),
      fetchJson("./data/question_bank_v2.json"),
      fetchJson("./data/scoring_config_v2.json"),
      fetchJson("./data/subtype_bank_v2.json"),
    ]);
    state.catalog = catalog;
    state.questionBank = questionBank;
    state.scoringConfig = scoringConfig;
    state.subtypeBank = subtypeBank;
    state.questions = [
      ...questionBank.coreQuestions.map((question) => ({ ...question, type: "core" })),
      ...questionBank.sceneQuestions.map((question) => ({ ...question, type: "scene" })),
    ];

    $("startButton").addEventListener("click", () => startTest(false));
    $("resumeButton").addEventListener("click", () => startTest(true));
    $("resetButton").addEventListener("click", resetTest);
    $("restartButton").addEventListener("click", resetTest);
    $("continueSubtypeButton").addEventListener("click", showFakeLogin);
    $("fakeLoginButton").addEventListener("click", showSubtypeHub);
    $("backToResultButton").addEventListener("click", () => showView("resultView"));
    $("hubBackButton").addEventListener("click", () => showView("resultView"));
    $("toggleQuestionDirectoryButton").addEventListener("click", toggleQuestionDirectory);
    $("exitSubtypeButton").addEventListener("click", showSubtypeHub);
    $("retrySubtypeButton").addEventListener("click", () => {
      if (state.selectedSubtypeFamilyId) startSubtypeTest(state.selectedSubtypeFamilyId);
    });
    $("backToSubtypeHubButton").addEventListener("click", showSubtypeHub);

    renderHeroOrbit();
    const saved = readSavedAnswers();
    $("resumeButton").style.display = Object.keys(saved).length ? "inline-flex" : "none";
  } catch (error) {
    renderBootError(error);
  }
}

async function fetchJson(url) {
  const separator = url.includes("?") ? "&" : "?";
  const response = await fetch(`${url}${separator}v=${CACHE_BUST}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`${url} 加载失败：${response.status}`);
  return response.json();
}

function renderBootError(error) {
  $("startView").innerHTML = `
    <section class="question-card">
      <p class="eyebrow">WorthMatch ABTI v2</p>
      <h1>资源没有加载成功</h1>
      <p class="lead">请用本地服务打开这个目录，例如 http://127.0.0.1:8772/</p>
      <p class="lead">${escapeHtml(String(error.message || error))}</p>
    </section>
  `;
}

function renderHeroOrbit() {
  const featureIds = ["cat", "dog", "rabbit", "horse", "sheep", "cow", "bird", "penguin", "fox", "bear", "capybara", "pig"];
  $("heroOrbit").innerHTML = featureIds
    .map((id) => {
      const animal = findAnimal(id);
      return `<img src="${homeOrbitPath(id)}" alt="${animal?.name || id}" />`;
    })
    .join("");
}

function startTest(resume) {
  state.answers = resume ? readSavedAnswers() : {};
  state.revisited = new Set();
  state.index = resume ? firstUnansweredIndex() : 0;
  showView("testView");
  renderQuestion({ scrollTop: true });
}

function showView(viewId) {
  for (const id of [
    "startView",
    "testView",
    "resultView",
    "loginView",
    "subtypeHubView",
    "subtypeTestView",
    "subtypeResultView",
  ]) {
    $(id).classList.toggle("hidden", id !== viewId);
  }
}

function readSavedAnswers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAnswers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.answers));
}

function firstUnansweredIndex() {
  const index = state.questions.findIndex((question) => state.answers[question.id] === undefined);
  return index === -1 ? state.questions.length - 1 : index;
}

function renderQuestion({ scrollTop = false } = {}) {
  const question = state.questions[state.index];
  const progress = (state.index + 1) / state.questions.length;
  $("progressText").textContent = `${state.index + 1} / ${state.questions.length}`;
  $("sectionText").textContent = question.type === "core" ? "主类关系量表" : "场景偏好微调";
  $("progressBar").style.width = `${Math.round(progress * 100)}%`;
  setQuestionScene(question.sceneId || question.id);
  if (question.type === "core") renderCoreQuestion(question);
  if (question.type === "scene") renderSceneQuestion(question);
  if (scrollTop) window.scrollTo(0, 0);
}

function renderCoreQuestion(question) {
  $("questionCard").innerHTML = `
    <div class="question-type">双陈述选择</div>
    <h2 class="question-title">哪边更像你？</h2>
    <div class="ab-statements">
      <div class="statement"><strong>A</strong>${escapeHtml(question.a)}</div>
      <div class="statement"><strong>B</strong>${escapeHtml(question.b)}</div>
    </div>
    <div class="scale-row">
      ${state.questionBank.scaleOptions
        .map(
          (option) => `
            <button class="scale-button ${state.answers[question.id] === option.value ? "selected" : ""}"
              type="button" data-value="${option.value}">${escapeHtml(option.label)}</button>
          `
        )
        .join("")}
    </div>
    ${renderQuestionFooter(question)}
  `;
  for (const button of document.querySelectorAll(".scale-button")) {
    button.addEventListener("click", () => answerQuestion(question.id, Number(button.dataset.value)));
  }
  bindQuestionFooter(question);
}

function renderSceneQuestion(question) {
  $("questionCard").innerHTML = `
    <div class="question-type">场景偏好</div>
    <h2 class="question-title">${escapeHtml(question.question)}</h2>
    <div class="choice-grid">
      ${question.options
        .map(
          (option, index) => `
            <button class="choice-button ${state.answers[question.id] === index ? "selected" : ""}"
              type="button" data-value="${index}">${escapeHtml(option.label)}</button>
          `
        )
        .join("")}
    </div>
    ${renderQuestionFooter(question)}
  `;
  for (const button of document.querySelectorAll(".choice-button")) {
    button.addEventListener("click", () => answerQuestion(question.id, Number(button.dataset.value)));
  }
  bindQuestionFooter(question);
}

function renderQuestionFooter(question) {
  const answered = state.answers[question.id] !== undefined;
  const isLast = state.index === state.questions.length - 1;
  return `
    <div class="question-footer">
      <button id="prevQuestionButton" class="prev-question-button" type="button" ${state.index === 0 ? "disabled" : ""}>上一题</button>
      <span>${answered ? "已选择，可修改" : "选择后自动进入下一题"}</span>
      <button id="nextQuestionButton" class="next-question-button" type="button" ${answered ? "" : "disabled"}>
        ${isLast ? "查看结果" : "下一题"}
      </button>
    </div>
  `;
}

function bindQuestionFooter(question) {
  $("prevQuestionButton").addEventListener("click", goBack);
  $("nextQuestionButton").addEventListener("click", () => {
    if (state.answers[question.id] !== undefined) goNext();
  });
}

function answerQuestion(id, value) {
  const wasAnswered = state.answers[id] !== undefined;
  const revisiting = wasAnswered || state.revisited.has(id);
  state.answers[id] = value;
  saveAnswers();
  if (revisiting) {
    renderQuestion();
    return;
  }
  goNext();
}

function goNext() {
  if (state.index < state.questions.length - 1) {
    state.index += 1;
    renderQuestion();
    if (window.matchMedia("(max-width: 900px)").matches) {
      $("questionCard").scrollIntoView({ block: "start" });
    }
  } else {
    renderResult();
  }
}

function goBack() {
  if (state.index <= 0) return;
  state.index -= 1;
  state.revisited.add(state.questions[state.index].id);
  renderQuestion();
}

function resetTest() {
  state.answers = {};
  state.index = 0;
  state.revisited = new Set();
  localStorage.removeItem(STORAGE_KEY);
  $("resumeButton").style.display = "none";
  showView("startView");
  window.scrollTo(0, 0);
}

function renderResult() {
  const result = scoreResponses(state.answers);
  localStorage.setItem(RESULT_KEY, JSON.stringify(result));
  localStorage.removeItem(STORAGE_KEY);
  $("resumeButton").style.display = "none";
  showView("resultView");
  window.scrollTo(0, 0);

  const main = result.mainAnimal;
  $("resultTitle").textContent = `${main.name}主调`;
  $("resultSubtitle").textContent = `${main.summary}${secondaryText(result.secondaryAnimals)}`;
  $("keywordList").innerHTML = main.keywords.map((keyword) => `<span class="chip">${escapeHtml(keyword)}</span>`).join("");
  setAnimalImage($("mainAnimalImage"), main.id, "hero", main.name);

  $("animalWeights").innerHTML = result.animalDistribution
    .slice(0, 6)
    .map(
      (animal) => `
        <div class="weight-item">
          <img src="${assetPath(animal.id, "mini")}" alt="" />
          <div>
            <strong>${escapeHtml(animal.name)}</strong>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(5, animal.score)}%"></div></div>
          </div>
          <strong>${animal.score}%</strong>
        </div>
      `
    )
    .join("");

  $("sceneList").innerHTML = result.topScenes.length
    ? result.topScenes.map((scene) => `<span class="scene-chip">${escapeHtml(scene.label)}</span>`).join("")
    : `<span class="scene-chip">场景答案较少</span>`;
  $("sceneNote").textContent = "场景题会轻微影响主动物，但不会单独决定结果。";

  $("traitBars").innerHTML = state.catalog.dimensionOrder
    .map((dimension) => {
      const value = result.traitVector[dimension] || 0;
      const percent = ((value + 2) / 4) * 100;
      return `
        <div class="trait-row">
          <span>${escapeHtml(state.catalog.dimensions[dimension] || dimension)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${percent}%"></div></div>
          <span>${value.toFixed(1)}</span>
        </div>
      `;
    })
    .join("");

  const confidencePercent = Math.round(result.metrics.confidence * 100);
  $("confidenceBlock").innerHTML = `
    <div class="confidence-meter" style="--confidence:${confidencePercent}%">${confidencePercent}%</div>
    <p class="panel-note">${result.metrics.needsTieBreaker ? "你的前几名动物比较接近，后续适合追加几道主类定型题。" : "这次答案内部一致性较好，主动物和副倾向区分比较清楚。"}</p>
  `;

  $("futureSubtypes").textContent = `${main.name}后续注册后可继续拆分方向：${main.futureSubtypes.join("、")}。当前结果页只展示主动物大类，不做品种判定。`;
}

function showFakeLogin() {
  const lastResult = readLastResult();
  const mainId = lastResult?.mainAnimal?.id || state.catalog.animals[0].id;
  state.selectedSubtypeFamilyId = mainId;
  const animal = findAnimal(mainId);
  $("loginPreview").innerHTML = `
    <img src="${assetPath(mainId, "mini")}" alt="" />
    <div>
      <strong>${escapeHtml(animal?.name || "主动物")}</strong>
      <p>登录后将优先进入这个主类的细分测试。你也可以在细分中心切换到任意动物。</p>
    </div>
  `;
  showView("loginView");
  window.scrollTo(0, 0);
}

function readLastResult() {
  try {
    return JSON.parse(localStorage.getItem(RESULT_KEY) || "null");
  } catch {
    return null;
  }
}

function showSubtypeHub() {
  renderSubtypeHub();
  showView("subtypeHubView");
  window.scrollTo(0, 0);
}

function renderSubtypeHub() {
  const selectedId = state.selectedSubtypeFamilyId || readLastResult()?.mainAnimal?.id || "cat";
  const selectedFamily = findSubtypeFamily(selectedId);
  const selectedAnimal = findAnimal(selectedId);
  $("recommendedSubtype").innerHTML = selectedFamily
    ? `
      <div class="recommended-copy">
        <p class="eyebrow">推荐继续</p>
        <h2>${escapeHtml(selectedFamily.familyName)}细分测试</h2>
        <p class="panel-note">包含 ${selectedFamily.subtypes.length} 个小类方向和 ${selectedFamily.questions.length} 道题。</p>
      </div>
      <img src="${assetPath(selectedId, "hero")}" alt="" />
      <button class="primary-button" type="button" data-start-family="${escapeHtml(selectedId)}">开始推荐细分</button>
    `
    : selectedAnimal
      ? `
        <div class="recommended-copy">
          <p class="eyebrow">推荐主类</p>
          <h2>${escapeHtml(selectedAnimal.name)}暂不开放细分</h2>
          <p class="panel-note">这个主类目前先保留大类结果，不强行拆出弱小类。你可以在下面选择猫、犬、兔、马、羊、牛、熊、企鹅、鸟鸟或狐继续试测。</p>
        </div>
        <img src="${assetPath(selectedId, "hero")}" alt="" />
      `
      : "";

  $("subtypeFamilyGrid").innerHTML = state.catalog.animals
    .map((animal) => {
      const family = findSubtypeFamily(animal.id);
      if (!family) {
        return `
          <article class="family-card disabled ${animal.id === selectedId ? "recommended" : ""}">
            <img src="${assetPath(animal.id, "mini")}" alt="" />
            <div>
              <p class="eyebrow">${escapeHtml(animal.tier)} · 暂不细分</p>
              <h3>${escapeHtml(animal.name)}</h3>
              <p>保留主动物结果，等数据量足够后再决定是否拆小类。</p>
            </div>
            <button class="secondary-button" type="button" disabled>未开放</button>
          </article>
        `;
      }
      return `
        <article class="family-card ${family.familyId === selectedId ? "recommended" : ""}">
          <img src="${assetPath(family.familyId, "mini")}" alt="" />
          <div>
            <p class="eyebrow">${escapeHtml(animal.tier)} · ${family.subtypes.length} 小类</p>
            <h3>${escapeHtml(family.familyName)}</h3>
            <p>${family.subtypes.map((subtype) => subtype.name).slice(0, 5).join("、")}</p>
          </div>
          <button class="secondary-button" type="button" data-start-family="${escapeHtml(family.familyId)}">开始测试</button>
        </article>
      `;
    })
    .join("");

  for (const button of document.querySelectorAll("[data-start-family]")) {
    button.addEventListener("click", () => startSubtypeTest(button.dataset.startFamily));
  }

  if (!$("questionDirectory").dataset.rendered) renderQuestionDirectory();
}

function renderQuestionDirectory() {
  $("questionDirectory").innerHTML = state.subtypeBank.families
    .map(
      (family) => `
      <details class="family-question-block">
        <summary>
          <strong>${escapeHtml(family.familyName)}</strong>
          <span>${family.subtypes.length} 个小类 / ${family.questions.length} 道题</span>
        </summary>
        <div class="subtype-chip-row">
          ${family.subtypes.map((subtype) => `<span class="chip">${escapeHtml(subtype.name)}</span>`).join("")}
        </div>
        <ol>
          ${family.questions
            .map(
              (question) => `
                <li>
                  <strong>A</strong> ${escapeHtml(question.a)}
                  <br />
                  <strong>B</strong> ${escapeHtml(question.b)}
                </li>
              `
            )
            .join("")}
        </ol>
      </details>
    `
    )
    .join("");
  $("questionDirectory").dataset.rendered = "1";
}

function toggleQuestionDirectory() {
  const directory = $("questionDirectory");
  const hidden = directory.classList.toggle("hidden");
  $("toggleQuestionDirectoryButton").textContent = hidden ? "展开题库" : "收起题库";
}

function startSubtypeTest(familyId) {
  const family = findSubtypeFamily(familyId);
  if (!family) return;
  state.selectedSubtypeFamilyId = familyId;
  state.subtypeIndex = 0;
  state.subtypeAnswers = {};
  state.subtypeRevisited = new Set();
  showView("subtypeTestView");
  renderSubtypeQuestion({ scrollTop: true });
}

function renderSubtypeQuestion({ scrollTop = false } = {}) {
  const family = findSubtypeFamily(state.selectedSubtypeFamilyId);
  const question = family.questions[state.subtypeIndex];
  const progress = (state.subtypeIndex + 1) / family.questions.length;
  $("subtypeSectionText").textContent = `${family.familyName}细分测试`;
  $("subtypeProgressText").textContent = `${state.subtypeIndex + 1} / ${family.questions.length}`;
  $("subtypeProgressBar").style.width = `${Math.round(progress * 100)}%`;
  $("subtypeScene").src = subtypeScenePath(question.sceneId || "S01");
  setAnimalImage($("subtypeAnimalImage"), family.familyId, "hero", family.familyName);
  renderSubtypeQuestionCard(family, question);
  if (scrollTop) window.scrollTo(0, 0);
}

function renderSubtypeQuestionCard(family, question) {
  $("subtypeQuestionCard").innerHTML = `
    <div class="question-type">${escapeHtml(family.familyName)} · 细分题</div>
    <h2 class="question-title">哪边更像你在这个主类里的关系方式？</h2>
    <div class="ab-statements">
      <div class="statement"><strong>A</strong>${escapeHtml(question.a)}</div>
      <div class="statement"><strong>B</strong>${escapeHtml(question.b)}</div>
    </div>
    <div class="scale-row">
      ${state.subtypeBank.scaleOptions
        .map(
          (option) => `
            <button class="scale-button ${state.subtypeAnswers[question.id] === option.value ? "selected" : ""}"
              type="button" data-value="${option.value}">${escapeHtml(option.label)}</button>
          `
        )
        .join("")}
    </div>
    <div class="question-footer">
      <button id="prevSubtypeButton" class="prev-question-button" type="button" ${state.subtypeIndex === 0 ? "disabled" : ""}>上一题</button>
      <span>${state.subtypeAnswers[question.id] !== undefined ? "已选择，可修改" : "选择后自动进入下一题"}</span>
      <button id="nextSubtypeButton" class="next-question-button" type="button" ${state.subtypeAnswers[question.id] !== undefined ? "" : "disabled"}>
        ${state.subtypeIndex === family.questions.length - 1 ? "查看细分结果" : "下一题"}
      </button>
    </div>
  `;
  for (const button of document.querySelectorAll("#subtypeQuestionCard .scale-button")) {
    button.addEventListener("click", () => answerSubtypeQuestion(question.id, Number(button.dataset.value)));
  }
  $("prevSubtypeButton").addEventListener("click", goSubtypeBack);
  $("nextSubtypeButton").addEventListener("click", () => {
    if (state.subtypeAnswers[question.id] !== undefined) goSubtypeNext();
  });
}

function answerSubtypeQuestion(id, value) {
  const wasAnswered = state.subtypeAnswers[id] !== undefined;
  const revisiting = wasAnswered || state.subtypeRevisited.has(id);
  state.subtypeAnswers[id] = value;
  if (revisiting) {
    renderSubtypeQuestion();
    return;
  }
  goSubtypeNext();
}

function goSubtypeNext() {
  const family = findSubtypeFamily(state.selectedSubtypeFamilyId);
  if (state.subtypeIndex < family.questions.length - 1) {
    state.subtypeIndex += 1;
    renderSubtypeQuestion();
  } else {
    renderSubtypeResult();
  }
}

function goSubtypeBack() {
  if (state.subtypeIndex <= 0) return;
  state.subtypeIndex -= 1;
  const family = findSubtypeFamily(state.selectedSubtypeFamilyId);
  state.subtypeRevisited.add(family.questions[state.subtypeIndex].id);
  renderSubtypeQuestion();
}

function renderSubtypeResult() {
  const family = findSubtypeFamily(state.selectedSubtypeFamilyId);
  const result = scoreSubtypeResponses(family, state.subtypeAnswers);
  showView("subtypeResultView");
  window.scrollTo(0, 0);
  $("subtypeResultEyebrow").textContent = `${family.familyName}细分结果`;
  $("subtypeResultTitle").textContent = result.mainSubtype.name;
  $("subtypeResultSubtitle").textContent = result.mainSubtype.summary;
  $("subtypeKeywordList").innerHTML = result.mainSubtype.keywords.map((keyword) => `<span class="chip">${escapeHtml(keyword)}</span>`).join("");
  setSubtypeImage($("subtypeResultImage"), result.mainSubtype, family);
  $("subtypeWeights").innerHTML = result.distribution
    .slice(0, 5)
    .map(
      (subtype) => `
        <div class="weight-item subtype-weight-item">
          <img src="${subtype.image || assetPath(family.familyId, "mini")}" alt="" />
          <div>
            <strong>${escapeHtml(subtype.name)}</strong>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(5, subtype.score)}%"></div></div>
          </div>
          <strong>${subtype.score}%</strong>
        </div>
      `
    )
    .join("");
  $("microBars").innerHTML = state.subtypeBank.axisOrder
    .map((axis) => {
      const value = result.microVector[axis] || 0;
      const percent = ((value + 2) / 4) * 100;
      return `
        <div class="trait-row">
          <span>${escapeHtml(family.axes[axis] || axis)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${percent}%"></div></div>
          <span>${value.toFixed(1)}</span>
        </div>
      `;
    })
    .join("");
}

function scoreResponses(responses) {
  const core = scoreCoreQuestions(responses);
  const scenes = scoreScenes(responses);
  const rankedAnimals = rankAnimals(core.traitVector, scenes.sceneVector);
  const p1 = rankedAnimals[0]?.probability || 0;
  const p2 = rankedAnimals[1]?.probability || 0;
  const dominance = clamp((p1 - p2) / 0.16, 0, 1);
  const consistency = calculateConsistency(core.itemSignals);
  const completion = (core.answeredCoreQuestions + scenes.answeredSceneQuestions) / state.questions.length;
  const dimensionStability = calculateDimensionStability(core.support);
  const confidence = 0.36 * dominance + 0.26 * consistency + 0.2 * completion + 0.18 * dimensionStability;

  return {
    resultKey: `abti_v2_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    version: "abti_v2_mainclass",
    mainAnimal: rankedAnimals[0],
    secondaryAnimals: rankedAnimals.slice(1, p1 - p2 < 0.08 ? 3 : 2),
    animalDistribution: rankedAnimals.map((animal) => ({
      id: animal.id,
      name: animal.name,
      tier: animal.tier,
      probability: round(animal.probability, 4),
      score: Math.round(animal.probability * 100),
      distance: round(animal.distance, 4),
    })),
    traitVector: Object.fromEntries(Object.entries(core.traitVector).map(([dimension, value]) => [dimension, round(value, 3)])),
    sceneVector: scenes.sceneVector,
    topScenes: scenes.topScenes,
    metrics: {
      confidence: round(confidence, 3),
      dominance: round(dominance, 3),
      consistency: round(consistency, 3),
      completion: round(completion, 3),
      dimensionStability: round(dimensionStability, 3),
      needsTieBreaker: p1 - p2 < 0.055 || p1 < 0.16 || consistency < 0.6 || confidence < 0.58,
    },
    createdAt: new Date().toISOString(),
  };
}

function scoreSubtypeResponses(family, answers) {
  const sums = Object.fromEntries(state.subtypeBank.axisOrder.map((axis) => [axis, 0]));
  const maxWeights = Object.fromEntries(state.subtypeBank.axisOrder.map((axis) => [axis, 0]));
  let answered = 0;
  for (const question of family.questions) {
    const response = normalizeResponse(answers[question.id]);
    if (response === null) continue;
    answered += 1;
    for (const impact of question.impacts) {
      const sideValue = response < 0 ? impact.a : impact.b;
      const strength = Math.abs(response) / 2;
      const weight = impact.weight || 1;
      sums[impact.axis] += sideValue * strength * weight;
      maxWeights[impact.axis] += weight;
    }
  }
  const microVector = {};
  for (const axis of state.subtypeBank.axisOrder) {
    microVector[axis] = maxWeights[axis] > 0 ? clamp((2 * sums[axis]) / maxWeights[axis], -2, 2) : 0;
  }
  const rawScores = family.subtypes.map((subtype) => {
    const distance = Math.sqrt(
      state.subtypeBank.axisOrder.reduce((sum, axis) => {
        return sum + ((microVector[axis] || 0) - (subtype.vector[axis] || 0)) ** 2;
      }, 0)
    );
    return {
      ...subtype,
      distance,
      raw: -distance / 0.92,
    };
  });
  const ranked = softmaxSubtypes(rawScores);
  return {
    familyId: family.familyId,
    familyName: family.familyName,
    mainSubtype: ranked[0],
    distribution: ranked.map((subtype) => ({
      ...subtype,
      probability: round(subtype.probability, 4),
      score: Math.round(subtype.probability * 100),
      distance: round(subtype.distance, 4),
    })),
    microVector,
    answered,
  };
}

function softmaxSubtypes(rawScores) {
  const maxRaw = Math.max(...rawScores.map((item) => item.raw));
  const expScores = rawScores.map((item) => ({ ...item, exp: Math.exp(item.raw - maxRaw) }));
  const total = expScores.reduce((sum, item) => sum + item.exp, 0);
  return expScores
    .map(({ exp, raw, vector, ...item }) => ({ ...item, probability: exp / total, raw }))
    .sort((a, b) => b.probability - a.probability);
}

function scoreCoreQuestions(responses) {
  const dimensions = state.catalog.dimensionOrder;
  const sums = Object.fromEntries(dimensions.map((dimension) => [dimension, 0]));
  const maxWeights = Object.fromEntries(dimensions.map((dimension) => [dimension, 0]));
  const itemSignals = Object.fromEntries(dimensions.map((dimension) => [dimension, []]));
  const support = Object.fromEntries(dimensions.map((dimension) => [dimension, 0]));
  let answered = 0;

  for (const question of state.questionBank.coreQuestions) {
    const response = normalizeResponse(responses[question.id]);
    if (response === null) continue;
    answered += 1;
    for (const impact of question.impacts) {
      const sideValue = response < 0 ? impact.a : impact.b;
      const strength = Math.abs(response) / 2;
      const itemWeight = question.discrimination * impact.weight;
      sums[impact.dimension] += sideValue * strength * itemWeight;
      maxWeights[impact.dimension] += itemWeight;
      support[impact.dimension] += impact.weight;
      itemSignals[impact.dimension].push(response === 0 ? 0 : sideValue * strength * 2);
    }
  }

  const traitVector = {};
  for (const dimension of dimensions) {
    traitVector[dimension] = maxWeights[dimension] > 0 ? clamp((2 * sums[dimension]) / maxWeights[dimension], -2, 2) : 0;
  }
  return { traitVector, itemSignals, support, answeredCoreQuestions: answered };
}

function scoreScenes(responses) {
  const sceneVector = Object.fromEntries(Object.keys(state.questionBank.sceneTags).map((tag) => [tag, 0]));
  let answered = 0;
  for (const question of state.questionBank.sceneQuestions) {
    const selected = question.options[responses[question.id]];
    if (!selected) continue;
    answered += 1;
    for (const tag of selected.tags) {
      sceneVector[tag] = (sceneVector[tag] || 0) + 1;
    }
  }
  const topScenes = Object.entries(sceneVector)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, score]) => ({ id, score, label: state.questionBank.sceneTags[id] || id }));
  return { sceneVector, topScenes, answeredSceneQuestions: answered };
}

function rankAnimals(traitVector, sceneVector) {
  const baseScores = state.catalog.animals.map((animal) => {
    const distance = weightedDistance(traitVector, animal.vector);
    const traitRaw = -distance / state.scoringConfig.temperature;
    const sceneRaw = sceneScore(animal.id, sceneVector);
    const priorRaw = Math.log(animal.prior || 1);
    return {
      ...animal,
      distance,
      raw:
        state.scoringConfig.rawWeights.trait * traitRaw +
        state.scoringConfig.rawWeights.scene * sceneRaw +
        state.scoringConfig.rawWeights.prior * priorRaw,
    };
  });

  const preliminary = softmax(baseScores);
  const vectorMagnitude = Math.sqrt(Object.values(traitVector).reduce((sum, value) => sum + value ** 2, 0));
  const dominance = (preliminary[0]?.probability || 0) - (preliminary[1]?.probability || 0);
  if (
    vectorMagnitude < state.scoringConfig.neutralRouting.vectorMagnitudeBelow &&
    dominance < state.scoringConfig.neutralRouting.dominanceBelow
  ) {
    for (const animal of baseScores) {
      animal.raw += state.scoringConfig.neutralRouting.boost[animal.id] || 0;
    }
  }
  return softmax(baseScores);
}

function weightedDistance(userVector, animalVector) {
  const sum = state.catalog.dimensionOrder.reduce((total, dimension) => {
    const weight = state.scoringConfig.dimensionWeights[dimension] || 1;
    return total + weight * ((userVector[dimension] || 0) - (animalVector[dimension] || 0)) ** 2;
  }, 0);
  return Math.sqrt(sum);
}

function sceneScore(animalId, sceneVector) {
  return Object.entries(sceneVector).reduce((sum, [tag, count]) => {
    const animalWeights = state.scoringConfig.sceneAnimalWeights[tag] || {};
    return sum + count * (animalWeights[animalId] || 0);
  }, 0);
}

function softmax(rawScores) {
  const maxRaw = Math.max(...rawScores.map((item) => item.raw));
  const expScores = rawScores.map((item) => ({ ...item, exp: Math.exp(item.raw - maxRaw) }));
  const total = expScores.reduce((sum, item) => sum + item.exp, 0);
  return expScores
    .map(({ exp, raw, vector, prior, ...item }) => ({ ...item, probability: exp / total, raw }))
    .sort((a, b) => b.probability - a.probability);
}

function calculateConsistency(itemSignals) {
  return mean(
    state.catalog.dimensionOrder.map((dimension) => {
      const signals = itemSignals[dimension];
      if (signals.length < 2) return 0.65;
      return clamp(1 - standardDeviation(signals) / 2.15, 0, 1);
    })
  );
}

function calculateDimensionStability(support) {
  return mean(state.catalog.dimensionOrder.map((dimension) => clamp(support[dimension] / 3.2, 0, 1)));
}

function secondaryText(secondaries) {
  if (!secondaries.length) return "";
  return ` 你还带一点${secondaries.map((animal) => animal.name).join("、")}气质。`;
}

function setQuestionScene(sceneId) {
  const image = $("questionScene");
  image.alt = "";
  image.onerror = () => {
    image.onerror = null;
    image.src = questionScenePath("MQ01");
  };
  image.src = questionScenePath(sceneId);
}

function setAnimalImage(image, animalId, pose, alt = "") {
  image.alt = alt;
  image.onerror = () => {
    image.onerror = null;
    image.src = assetPath("dog", "hero");
  };
  image.src = assetPath(animalId, pose);
}

function assetPath(animalId, pose) {
  return `./assets/animals/transparent/${animalId}/${animalId}_${pose}_transparent.png?v=${CACHE_BUST}`;
}

function homeOrbitPath(animalId) {
  return `./assets/home_orbit/transparent/${animalId}_home_transparent.png?v=${CACHE_BUST}`;
}

function questionScenePath(sceneId) {
  return `./assets/main_scenes/transparent/${sceneId}_transparent.png?v=${CACHE_BUST}`;
}

function findAnimal(id) {
  return state.catalog.animals.find((animal) => animal.id === id);
}

function findSubtypeFamily(id) {
  return state.subtypeBank.families.find((family) => family.familyId === id);
}

function subtypeScenePath(sceneId) {
  return `./assets/subtype_family_scenes/transparent/${sceneId}_transparent.png?v=${CACHE_BUST}`;
}

function setSubtypeImage(image, subtype, family) {
  image.alt = subtype.name;
  image.onerror = () => {
    image.onerror = null;
    image.src = assetPath(family.familyId, "happy");
  };
  image.src = `${subtype.image}?v=${CACHE_BUST}`;
}

function normalizeResponse(value) {
  return [-2, -1, 0, 1, 2].includes(value) ? value : null;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

function standardDeviation(values) {
  const average = mean(values);
  return Math.sqrt(mean(values.map((value) => (value - average) ** 2)));
}

function round(value, digits) {
  return Number(value.toFixed(digits));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
