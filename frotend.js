console.log("✅ frontend.js ishladi");

const qs = (s, p = document) => p.querySelector(s);

const LESSONS = [
  { num: "01", tag: "HTML", title: "HTML asoslari", desc: "Teglar, strukturа, head/body, semantik." },
  { num: "02", tag: "HTML", title: "Formalar", desc: "input, label, validation, button." },
  { num: "03", tag: "CSS",  title: "CSS asoslari", desc: "selector, box-model, units, fonts." },
  { num: "04", tag: "CSS",  title: "Flex/Grid", desc: "layout, responsive, alignment." },
  { num: "05", tag: "JS",   title: "JS boshlanish", desc: "variables, types, conditions, loops." },
  { num: "06", tag: "JS",   title: "DOM + Events", desc: "querySelector, addEventListener, UI." },
];

document.addEventListener("DOMContentLoaded", () => {
  const grid = qs("#lessonsGrid");
  if (!grid) {
    console.error("❌ #lessonsGrid topilmadi!");
    return;
  }

  grid.innerHTML = LESSONS.map(l => `
    <article class="card lessonCard">
      <div class="lessonTop">
        <div class="lessonNum">${l.num}</div>
        <div class="lessonTag">${l.tag}</div>
      </div>
      <div class="lessonTitle">${l.title}</div>
      <p class="lessonDesc">${l.desc}</p>
      <button class="lessonBtn">Ochish</button>
    </article>
  `).join("");
});